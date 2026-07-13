import {
  ai,
  buildOfficeContext,
  cacheGet,
  cacheSet,
  CLASSIFY_MODEL,
  fetchGoogleNews,
  generateWithRetry,
  parseJsonLoose,
} from "./_lib/core.js";

// Live political narrative feed for the War Desk — real Google News results,
// classified by Gemini into the fire/smolder/spark shape the UI expects.
export default async function handler(req, res) {
  const { constituency, state, party } = req.query ?? {};
  const query = [constituency, state, "MLA OR MP OR politics"].filter(Boolean).join(" ") || "Indian politics";

  const cached = cacheGet(`narratives:${query}`);
  if (cached) return res.status(200).json({ ...cached, cached: true });

  try {
    const items = await fetchGoogleNews(query, 10);
    if (items.length === 0) {
      return res.status(200).json({ narratives: [], source: "live", note: "No live results for this query." });
    }

    if (!ai) {
      // No Gemini configured — return raw headlines in a minimal shape rather than failing.
      return res.status(200).json({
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
    res.status(200).json(payload);
  } catch (err) {
    console.error("[rajniti-api] /api/narratives error:", err?.message || err);
    res.status(502).json({ error: "Live news fetch failed", detail: String(err?.message || err) });
  }
}
