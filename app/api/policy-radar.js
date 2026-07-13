import { cacheGet, cacheSet, fetchGoogleNews } from "./_lib/core.js";

// Live policy/scheme radar — real Google News results for government orders,
// schemes, and yojanas relevant to this office's state.
export default async function handler(req, res) {
  const { state, constituency } = req.query ?? {};
  const query =
    [state, "government order OR scheme OR yojana OR subsidy"].filter(Boolean).join(" ") ||
    "India government scheme";

  const cached = cacheGet(`policy:${query}`);
  if (cached) return res.status(200).json({ ...cached, cached: true });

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
    res.status(200).json(payload);
  } catch (err) {
    console.error("[rajniti-api] /api/policy-radar error:", err?.message || err);
    res.status(502).json({ error: "Live policy feed fetch failed", detail: String(err?.message || err) });
  }
}
