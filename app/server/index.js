import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { XMLParser } from "fast-xml-parser";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

const apiKey = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

if (!apiKey) {
  console.warn(
    "\n[rajniti-api] WARNING: GEMINI_API_KEY is not set. Create app/server/.env with GEMINI_API_KEY=your_key_here\n"
  );
}

const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;
const FALLBACK_MODEL = "gemini-3.1-flash-lite";
// Headline classification is a simple labeling task — the lite model handles it
// well and responds in ~1s instead of 10-30s, which is what makes the dashboard
// feel instant. Speech/research generation (/api/ask) keeps the full model.
const CLASSIFY_MODEL = "gemini-3.1-flash-lite";

// Simple in-memory TTL cache so repeat dashboard loads don't re-pay the
// news-fetch + classification latency. Keyed by query string.
const CACHE_TTL_MS = 10 * 60 * 1000;
const responseCache = new Map();

function cacheGet(key) {
  const hit = responseCache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;
  responseCache.delete(key);
  return null;
}

function cacheSet(key, value) {
  responseCache.set(key, { at: Date.now(), value });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithRetry(contents, config, preferredModel = MODEL) {
  const attempts = [
    { model: preferredModel, delay: 0 },
    { model: preferredModel, delay: 800 },
    { model: FALLBACK_MODEL, delay: 0 },
  ];
  let lastErr;
  for (const { model, delay } of attempts) {
    if (delay) await sleep(delay);
    try {
      const response = await ai.models.generateContent({ model, contents, config });
      return { text: response.text ?? "", model };
    } catch (err) {
      lastErr = err;
      const retryable = err?.status === 503 || /UNAVAILABLE|overloaded|high demand/i.test(err?.message ?? "");
      if (!retryable) throw err;
    }
  }
  throw lastErr;
}

function parseJsonLoose(text) {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  return JSON.parse(cleaned);
}

// --- Live news (Google News RSS — free, keyless) ---
const xmlParser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });

async function fetchGoogleNews(query, limit = 8) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-IN&gl=IN&ceid=IN:en`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (RajnitiOS news fetcher)" } });
  if (!res.ok) throw new Error(`Google News fetch failed: ${res.status}`);
  const xml = await res.text();
  const parsed = xmlParser.parse(xml);
  const items = parsed?.rss?.channel?.item ?? [];
  const list = Array.isArray(items) ? items : [items];
  return list.slice(0, limit).map((item) => ({
    title: String(item.title ?? "").trim(),
    link: String(item.link ?? "").trim(),
    source: typeof item.source === "object" ? item.source?.["#text"] : item.source,
    pubDate: item.pubDate ?? null,
  }));
}

// Grounding context — built entirely from the real office profile and real
// records (complaints/promises/contacts) the user has actually entered into
// the app. No fabricated case history — if there's no real data yet, the
// Oracle says so instead of inventing constituents or events.
function buildOfficeContext(profile, records) {
  const identity = profile?.fullName
    ? `You are answering on behalf of the office of ${profile.honorific ?? ""} ${profile.fullName}, ${
        profile.position ?? "a public representative"
      }${profile.constituency ? ` for ${profile.constituency}` : ""}${
        profile.state ? `, ${profile.state}` : ""
      }${profile.party ? ` (${profile.party})` : ""}.`
    : "You are answering on behalf of a public representative's office. No office profile has been set up yet — do not invent a name, constituency, or party.";

  const languageNote = profile?.languages?.length
    ? `\nThe office primarily works in: ${profile.languages.join(", ")}. Default to the representative's own language when the request doesn't specify one.`
    : "";

  const priorityNote = profile?.priorityIssues?.length
    ? `\nThis office's stated top priorities: ${profile.priorityIssues.join(", ")}.`
    : "";

  const partyNote = profile?.party
    ? `\nThis office belongs to ${profile.party}. You work exclusively for this office: write as its advocate, not as a neutral referee between it and rival parties — regardless of which party holds power nationally or in the state. Give this office's party credit for its real work, and when a request calls for contrasting with opposition parties or the ruling party (if different from this office's), argue this office's position persuasively using true, verifiable facts. Never draft content that argues the opposing party's case, praises a rival party at this office's expense, or presents rival framing as equally valid. This does not license fabrication, defamation, or hate speech — persuasive and partisan is fine; false or invented claims about real people or events is not.`
    : "";

  const complaints = records?.complaints ?? [];
  const promises = records?.promises ?? [];
  const contacts = records?.contacts ?? [];

  const complaintsNote = complaints.length
    ? `\n- Real logged grievances (${complaints.length} total): ${complaints
        .slice(0, 15)
        .map((c) => `"${c.category}" in ${c.village} (${c.status}, ${c.urgency} priority)`)
        .join("; ")}`
    : "\n- No grievances have been logged in this office yet.";

  const promisesNote = promises.length
    ? `\n- Real tracked promises (${promises.length} total): ${promises
        .slice(0, 15)
        .map((p) => `"${p.title}" — made to ${p.madeTo} (${p.status})`)
        .join("; ")}`
    : "\n- No promises have been tracked in this office yet.";

  const contactsNote = contacts.length
    ? `\n- Real contacts on file (${contacts.length} total): ${contacts
        .slice(0, 15)
        .map((c) => `${c.name} (${c.role}, ${c.category})`)
        .join("; ")}`
    : "\n- No contacts have been added yet.";

  return `
You are the Oracle — the research and speechwriting AI inside Rajniti OS,
an AI operating system for a public representative's office. ${identity}${languageNote}${priorityNote}${partyNote}

The only ground truth about this specific office's history is what follows — everything else
you know is general public knowledge (laws, schemes, national politics), not this office's record:${complaintsNote}${promisesNote}${contactsNote}

Instructions:
- Never invent specific constituents, complaints, promises, or events for this office that
  aren't listed above. If asked something like "what did I say about X" and there's no real
  record of it, say plainly that no such record exists yet rather than fabricating one.
- You may still use general knowledge (laws, government schemes, national/state political
  context, standard speech craft) to help draft something useful — just don't pretend it's
  this office's own history when it isn't.
- Answer in the voice and register appropriate to the request (speech, press note, research
  summary, etc).
- If the user writes in Hindi, Telugu, or asks for a regional language, respond in that language.
- Be concise unless a full speech/document is explicitly requested.
`.trim();
}

app.post("/api/ask", async (req, res) => {
  const { query, profile, records } = req.body ?? {};
  if (!query || typeof query !== "string") {
    return res.status(400).json({ error: "Missing 'query' string in request body." });
  }
  if (!ai) {
    return res.status(500).json({
      error: "GEMINI_API_KEY is not configured on the server. Add it to app/server/.env",
    });
  }

  try {
    const officeContext = buildOfficeContext(profile, records);
    const contents = [
      { role: "user", parts: [{ text: `${officeContext}\n\nRepresentative's request: ${query}` }] },
    ];
    const { text, model } = await generateWithRetry(contents);
    res.json({ text, model });
  } catch (err) {
    console.error("[rajniti-api] Gemini error:", err?.message || err);
    res.status(502).json({ error: "Gemini request failed", detail: String(err?.message || err) });
  }
});

// Live political narrative feed for the War Desk — real Google News results,
// classified by Gemini into the fire/smolder/spark shape the UI expects.
app.get("/api/narratives", async (req, res) => {
  const { constituency, state, party } = req.query;
  const query = [constituency, state, "MLA OR MP OR politics"].filter(Boolean).join(" ") || "Indian politics";

  const cached = cacheGet(`narratives:${query}`);
  if (cached) return res.json({ ...cached, cached: true });

  try {
    const items = await fetchGoogleNews(query, 10);
    if (items.length === 0) {
      return res.json({ narratives: [], source: "live", note: "No live results for this query." });
    }

    if (!ai) {
      // No Gemini configured — return raw headlines in a minimal shape rather than failing.
      return res.json({
        narratives: items.map((it, i) => ({
          id: `live-${i}`,
          headline: it.title,
          stage: "spark",
          source: it.source || "Google News",
          reach: "—",
          sentiment: "neutral",
          summary: it.title,
          suggestedResponse: "Connect GEMINI_API_KEY to get AI-classified stage, sentiment, and suggested response.",
          detectedAt: it.pubDate || "just now",
          link: it.link,
        })),
        source: "live-unclassified",
      });
    }

    const officeContext = buildOfficeContext({ constituency, state, party });
    const prompt = `${officeContext}

Below are real, current news headlines mentioning this constituency/state/politics. Classify each as
a political narrative relevant to this representative's office. For each headline, return an object:
{ "headline": string, "stage": "fire"|"smolder"|"spark", "sentiment": "negative"|"neutral"|"positive",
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

    const { text } = await generateWithRetry(
      [{ role: "user", parts: [{ text: prompt }] }],
      { responseMimeType: "application/json" },
      CLASSIFY_MODEL
    );

    let classified;
    try {
      classified = parseJsonLoose(text);
    } catch {
      classified = [];
    }

    const narratives = (Array.isArray(classified) ? classified : []).map((c, i) => {
      const matched = items.find((it) => it.title === c.headline) || items[i] || {};
      return {
        id: `live-${i}`,
        headline: c.headline || matched.title,
        stage: ["fire", "smolder", "spark"].includes(c.stage) ? c.stage : "spark",
        source: matched.source || "Google News",
        reach: "live · Google News",
        sentiment: ["negative", "neutral", "positive"].includes(c.sentiment) ? c.sentiment : "neutral",
        summary: c.summary || matched.title,
        suggestedResponse: c.suggestedResponse || "Review and decide whether a response is warranted.",
        detectedAt: matched.pubDate || "just now",
        link: matched.link,
      };
    });

    const payload = { narratives, source: "live" };
    cacheSet(`narratives:${query}`, payload);
    res.json(payload);
  } catch (err) {
    console.error("[rajniti-api] /api/narratives error:", err?.message || err);
    res.status(502).json({ error: "Live news fetch failed", detail: String(err?.message || err) });
  }
});

// Live policy/scheme radar — real Google News results for government orders,
// schemes, and yojanas relevant to this office's state.
app.get("/api/policy-radar", async (req, res) => {
  const { state, constituency } = req.query;
  const query = [state, "government order OR scheme OR yojana OR subsidy"].filter(Boolean).join(" ") ||
    "India government scheme";

  const cached = cacheGet(`policy:${query}`);
  if (cached) return res.json({ ...cached, cached: true });

  try {
    const items = await fetchGoogleNews(query, 8);
    const payload = {
      items: items.map((it) => ({
        title: it.title,
        source: it.source || "Google News",
        pubDate: it.pubDate,
        link: it.link,
      })),
      constituency: constituency || null,
      state: state || null,
    };
    cacheSet(`policy:${query}`, payload);
    res.json(payload);
  } catch (err) {
    console.error("[rajniti-api] /api/policy-radar error:", err?.message || err);
    res.status(502).json({ error: "Live policy feed fetch failed", detail: String(err?.message || err) });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, model: MODEL, configured: Boolean(apiKey) });
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => {
  console.log(`[rajniti-api] listening on http://localhost:${PORT}`);
});
