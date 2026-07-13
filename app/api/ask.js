import { ai, buildOfficeContext, generateWithRetry } from "./_lib/core.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { query, profile, records } = req.body ?? {};
  if (!query || typeof query !== "string") {
    return res.status(400).json({ error: "Missing 'query' string in request body." });
  }
  if (!ai) {
    return res.status(500).json({
      error: "GEMINI_API_KEY is not configured. Add it in Vercel Project Settings → Environment Variables.",
    });
  }

  try {
    const officeContext = buildOfficeContext(profile, records);
    const contents = [
      { role: "user", parts: [{ text: `${officeContext}\n\nRepresentative's request: ${query}` }] },
    ];
    const { text, model } = await generateWithRetry(contents);
    res.status(200).json({ text, model });
  } catch (err) {
    console.error("[rajniti-api] Gemini error:", err?.message || err);
    res.status(502).json({ error: "Gemini request failed", detail: String(err?.message || err) });
  }
}
