// Local dev server only. Thin Express wrapper around the same shared logic
// used by the Vercel serverless functions in app/api/*.js — see
// app/api/_lib/core.js for the actual Gemini/news implementation. Production
// (Vercel) does not run this file at all; it deploys api/*.js directly and
// reads env vars from the Vercel dashboard instead of server/.env.
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

// Imported after dotenv.config() so core.js reads the loaded env vars.
const {
  ai,
  apiKey,
  MODEL,
  CLASSIFY_MODEL,
  buildOfficeContext,
  generateWithRetry,
  parseJsonLoose,
  fetchGoogleNews,
  cacheGet,
  cacheSet,
} = await import("../api/_lib/core.js");

if (!apiKey) {
  console.warn(
    "\n[rajniti-api] WARNING: GEMINI_API_KEY is not set. Create app/server/.env with GEMINI_API_KEY=your_key_here\n"
  );
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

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
