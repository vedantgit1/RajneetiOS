// Framework-agnostic request handlers. Both the Vercel serverless functions
// (api/*.js) and the local Express dev server (server/index.js) call these,
// so the two deployment targets can't drift apart — previously the whole
// /api/narratives prompt existed twice, in two files, edited separately.
//
// Each handler takes plain input and returns { status, headers, body }. No
// req/res objects, which also makes them directly unit-testable.
import {
  ai,
  apiKey,
  MODEL,
  CLASSIFY_MODEL,
  buildOfficeContext,
  cacheGet,
  cacheGetStale,
  cacheSet,
  fetchGoogleNews,
  generateWithRetry,
  isAuthError,
  isQuotaError,
  parseJsonLoose,
  singleFlight,
} from "./core.js";

const MAX_QUERY_CHARS = 8000;

// Query params arrive as string | string[] | undefined depending on the
// runtime and on repeated keys (?state=A&state=B). Normalize to one string.
export function firstStr(value, max = 120) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") return "";
  const trimmed = raw.replace(/[\r\n]+/g, " ").trim();
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

function geminiFailure(err, label) {
  console.error(`[rajniti-api] ${label}:`, err?.message || err);
  if (isQuotaError(err)) {
    return {
      status: 429,
      body: {
        error:
          "The Gemini project has hit its quota or monthly spend cap. Raise the cap at https://ai.studio/spend (or wait for the quota to reset), then try again.",
        detail: String(err?.message || err),
      },
    };
  }
  if (isAuthError(err)) {
    return {
      status: 401,
      body: {
        error: "The Gemini API key was rejected. Check GEMINI_API_KEY is a valid, enabled key.",
        detail: String(err?.message || err),
      },
    };
  }
  return { status: 502, body: { error: "Gemini request failed", detail: String(err?.message || err) } };
}

const NO_KEY_MESSAGE =
  "GEMINI_API_KEY is not configured. Set it in app/server/.env locally, or in Vercel Project Settings → Environment Variables.";

// --- /api/health -------------------------------------------------------

export function healthHandler() {
  return {
    status: 200,
    body: {
      ok: true,
      model: MODEL,
      classifyModel: CLASSIFY_MODEL,
      configured: Boolean(apiKey),
      // Surfaces the most common misconfiguration (a placeholder or truncated
      // key pasted into the dashboard) without ever echoing the key itself.
      keyLooksValid: Boolean(apiKey) && /^AIza[0-9A-Za-z_-]{30,}$/.test(apiKey),
      time: new Date().toISOString(),
    },
  };
}

// --- /api/ask ----------------------------------------------------------

export async function askHandler(body) {
  const payload = body && typeof body === "object" ? body : {};
  const rawQuery = payload.query;

  if (typeof rawQuery !== "string" || !rawQuery.trim()) {
    return { status: 400, body: { error: "Missing 'query' string in request body." } };
  }
  const query = rawQuery.trim().slice(0, MAX_QUERY_CHARS);

  if (!ai) return { status: 503, body: { error: NO_KEY_MESSAGE } };

  try {
    const officeContext = buildOfficeContext(payload.profile, payload.records);
    const { text, model } = await generateWithRetry([
      { role: "user", parts: [{ text: `${officeContext}\n\nRepresentative's request: ${query}` }] },
    ]);

    if (!text.trim()) {
      return {
        status: 502,
        body: {
          error:
            "The Oracle returned an empty response — this usually means the request was blocked by a safety filter. Try rephrasing it.",
        },
      };
    }
    return { status: 200, body: { text, model } };
  } catch (err) {
    return geminiFailure(err, "Gemini error");
  }
}

// --- /api/narratives ---------------------------------------------------

function unclassified(items) {
  return items.map((it, i) => ({
    id: `live-${i}`,
    headline: it.title,
    stage: "spark",
    source: it.source || "Google News",
    reach: "live · Google News",
    sentiment: "neutral",
    summary: it.title,
    suggestedResponse: "Connect GEMINI_API_KEY to get AI-classified stage, sentiment, and suggested response.",
    detectedAt: it.pubDate || "just now",
    link: it.link,
  }));
}

function buildNarrativePrompt(officeContext, items) {
  return `${officeContext}

Below are real, current news headlines mentioning this constituency/state/politics. Classify each as
a political narrative relevant to this representative's office. For each headline you keep, return an object:
{ "index": number (the headline's number from the list below — required, so results stay linked to
  their real source and URL), "headline": string, "stage": "fire"|"smolder"|"spark",
  "sentiment": "negative"|"neutral"|"positive",
  "summary": string (1-2 sentences, what this means for the office), "suggestedResponse": string (1-2
  sentences, concrete action) }
"fire" = actively damaging and spreading now, "smolder" = building attention, worth monitoring,
"spark" = minor/early, low reach so far. Score "sentiment" from this office's own political
interest, not generic tone — a story that helps a rival party or damages this office is
"negative" for this office even if the headline's wording is upbeat, and vice versa. Every
"suggestedResponse" should advance or protect this office's position. If a headline is
irrelevant to local politics/governance, skip it. Return ONLY a JSON array, no markdown, no
commentary.

Headlines:
${items.map((it, i) => `${i + 1}. ${it.title} (source: ${it.source || "unknown"}, ${it.pubDate || "recent"})`).join("\n")}`;
}

export async function narrativesHandler(params) {
  const constituency = firstStr(params?.constituency);
  const state = firstStr(params?.state);
  const party = firstStr(params?.party);
  const query = [constituency, state, "MLA OR MP OR politics"].filter(Boolean).join(" ") || "Indian politics";
  const cacheKey = `narratives:${query}`;

  const cached = cacheGet(cacheKey);
  if (cached) return { status: 200, headers: CACHE_HEADERS, body: { ...cached, cached: true } };

  try {
    // Collapse concurrent identical requests (War Desk + Morning Brief both
    // mount this feed) onto a single upstream fetch + classification.
    const payload = await singleFlight(cacheKey, async () => {
      const fresh = cacheGet(cacheKey);
      if (fresh) return { ...fresh, cached: true };
      // Every computed outcome is cached — including the degraded ones. A
      // missing key or a classifier outage must not turn into a fresh Google
      // News round-trip on every single dashboard load.
      const result = await computeNarratives({ query, constituency, state, party });
      cacheSet(cacheKey, result);
      return result;
    });

    return { status: 200, headers: CACHE_HEADERS, body: payload };
  } catch (err) {
    console.error("[rajniti-api] /api/narratives error:", err?.message || err);
    const stale = cacheGetStale(cacheKey);
    if (stale) return { status: 200, headers: CACHE_HEADERS, body: { ...stale, cached: true, stale: true } };
    return { status: 502, body: { error: "Live news fetch failed", detail: String(err?.message || err) } };
  }
}

async function computeNarratives({ query, constituency, state, party }) {
  const items = await fetchGoogleNews(query, 10);
  if (items.length === 0) {
    return { narratives: [], source: "live", note: "No live results for this query." };
  }
  if (!ai) {
    return { narratives: unclassified(items), source: "live-unclassified", note: NO_KEY_MESSAGE };
  }

  const officeContext = buildOfficeContext({ constituency, state, party });
  let text = "";
  try {
    ({ text } = await generateWithRetry(
      [{ role: "user", parts: [{ text: buildNarrativePrompt(officeContext, items) }] }],
      { responseMimeType: "application/json" },
      CLASSIFY_MODEL
    ));
  } catch (err) {
    // Classification is an enhancement, not the feature. Real headlines
    // still beat an error screen, so degrade instead of failing.
    console.error("[rajniti-api] narrative classification failed:", err?.message || err);
    return {
      narratives: unclassified(items),
      source: "live-unclassified",
      note: isAuthError(err)
        ? "The Gemini API key was rejected — showing unclassified live headlines."
        : "AI classification is temporarily unavailable — showing unclassified live headlines.",
    };
  }

  const classified = parseJsonLoose(text);
  const rows = Array.isArray(classified) ? classified : Array.isArray(classified?.narratives) ? classified.narratives : [];
  if (rows.length === 0) {
    return { narratives: unclassified(items), source: "live-unclassified" };
  }

  const narratives = rows
    .filter((c) => c && typeof c === "object")
    .map((c, i) => {
      // Match by the model-supplied index first: it skips irrelevant
      // headlines, so positional matching used to attach the wrong
      // source and link to a story.
      const idx = Number(c.index);
      const byIndex = Number.isInteger(idx) && idx >= 1 && idx <= items.length ? items[idx - 1] : null;
      const byTitle = items.find((it) => it.title === c.headline);
      const matched = byIndex || byTitle || null;
      const headline = String(c.headline ?? matched?.title ?? "").trim();
      if (!headline) return null;
      return {
        id: `live-${i}`,
        headline,
        stage: ["fire", "smolder", "spark"].includes(c.stage) ? c.stage : "spark",
        source: matched?.source || "Google News",
        reach: "live · Google News",
        sentiment: ["negative", "neutral", "positive"].includes(c.sentiment) ? c.sentiment : "neutral",
        summary: String(c.summary ?? "").trim() || headline,
        suggestedResponse:
          String(c.suggestedResponse ?? "").trim() || "Review and decide whether a response is warranted.",
        detectedAt: matched?.pubDate || "just now",
        // Only ever link to a headline we actually matched — never guess
        // a URL for a story the model reworded.
        link: matched?.link,
      };
    })
    .filter(Boolean);

  return { narratives: narratives.length ? narratives : unclassified(items), source: "live" };
}

// --- /api/policy-radar -------------------------------------------------

const CACHE_HEADERS = {
  // Let Vercel's edge serve the same feed to everyone for 5 minutes and keep
  // serving it while revalidating — the underlying data is identical per query.
  "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=3600",
};

export async function policyRadarHandler(params) {
  const state = firstStr(params?.state);
  const constituency = firstStr(params?.constituency);
  const query =
    [state, "government order OR scheme OR yojana OR subsidy"].filter(Boolean).join(" ") || "India government scheme";
  const cacheKey = `policy:${query}`;

  const cached = cacheGet(cacheKey);
  if (cached) return { status: 200, headers: CACHE_HEADERS, body: { ...cached, cached: true } };

  try {
    const payload = await singleFlight(cacheKey, async () => {
      const fresh = cacheGet(cacheKey);
      if (fresh) return { ...fresh, cached: true };
      const items = await fetchGoogleNews(query, 8);
      const result = {
        items: items.map((it) => ({
          title: it.title,
          source: it.source || "Google News",
          pubDate: it.pubDate,
          link: it.link,
        })),
        constituency: constituency || null,
        state: state || null,
      };
      cacheSet(cacheKey, result);
      return result;
    });
    return { status: 200, headers: CACHE_HEADERS, body: payload };
  } catch (err) {
    console.error("[rajniti-api] /api/policy-radar error:", err?.message || err);
    const stale = cacheGetStale(cacheKey);
    if (stale) return { status: 200, headers: CACHE_HEADERS, body: { ...stale, cached: true, stale: true } };
    return { status: 502, body: { error: "Live policy feed fetch failed", detail: String(err?.message || err) } };
  }
}
