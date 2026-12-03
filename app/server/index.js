// Local dev server only. Thin Express wrapper around the same shared logic
// used by the Vercel serverless functions in app/api/*.js — see
// app/api/_lib/handlers.js for the actual request handling and
// app/api/_lib/core.js for the Gemini/news implementation. Production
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
const { apiKey, MODEL } = await import("../api/_lib/core.js");
const { askHandler, healthHandler, narrativesHandler, policyRadarHandler } = await import("../api/_lib/handlers.js");

if (!apiKey) {
  console.warn(
    "\n[rajniti-api] WARNING: GEMINI_API_KEY is not set. Copy app/server/.env.example to app/server/.env and add your key.\n"
  );
}

const app = express();
app.disable("x-powered-by");
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "2mb" }));

// express.json() throws on malformed bodies; without this the client gets an
// HTML error page and `await res.json()` blows up in the browser instead of
// showing the real problem.
app.use((err, _req, res, next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }
  return next(err);
});

// Bridges a { status, headers, body } handler result onto an Express response.
function route(run, pick) {
  return async (req, res, next) => {
    try {
      const result = await run(pick(req));
      for (const [key, value] of Object.entries(result.headers ?? {})) res.setHeader(key, value);
      res.status(result.status).json(result.body);
    } catch (err) {
      next(err);
    }
  };
}

app.post("/api/ask", route(askHandler, (req) => req.body));
app.get("/api/narratives", route(narrativesHandler, (req) => req.query));
app.get("/api/policy-radar", route(policyRadarHandler, (req) => req.query));
app.get("/api/health", route(healthHandler, () => undefined));

app.use("/api", (_req, res) => res.status(404).json({ error: "No such API route." }));

app.use((err, _req, res, _next) => {
  console.error("[rajniti-api] unhandled error:", err?.stack || err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = Number(process.env.PORT) || 8787;
const server = app.listen(PORT, () => {
  console.log(`[rajniti-api] listening on http://localhost:${PORT} (model: ${MODEL})`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `[rajniti-api] Port ${PORT} is already in use — another dev server is probably running. Stop it, or set PORT in app/server/.env.`
    );
    process.exit(1);
  }
  throw err;
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
