import { apiKey, MODEL } from "./_lib/core.js";

export default function handler(_req, res) {
  res.status(200).json({ ok: true, model: MODEL, configured: Boolean(apiKey) });
}
