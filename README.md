# Rajniti OS

The AI Operating System for Public Leadership — a working prototype for MPs, MLAs,
corporators, and public offices: citizen grievance tracking, live political narrative
monitoring, promise tracking, constituency intelligence, and an AI research/speechwriting
assistant grounded only in the office's own real records.

The actual project lives in [`app/`](app/) — a Vite + React frontend with a Gemini-backed
API (Express locally, Vercel serverless functions in production).

## Local development

```bash
cd app
npm install
cp server/.env.example server/.env   # then add your real GEMINI_API_KEY
npm run dev            # frontend, http://localhost:5173
npm run server          # API, http://localhost:8787 (separate terminal)
```

## Deploying to Vercel

This project deploys from the **repo root** — leave Vercel's Root Directory blank.
[`vercel.json`](vercel.json) at the root supplies the build command and points the output
at `app/dist`.

The serverless functions live in [`api/`](api/) **at the repo root**, not in `app/api/`.
That is not cosmetic: Vercel only turns files under the project root's `/api` into
functions, so functions under `app/` are never deployed from a root-directory project —
a rewrite cannot substitute for that, because a rewrite destination is a URL path, not a
filesystem path. Those root files are 4-line entrypoints; the implementation they share
with the local Express dev server lives in [`app/api/_lib/`](app/api/_lib/).

Note: clicking **Redeploy** on an existing deployment replays that deployment's original
build snapshot. After changing project settings, trigger a fresh deployment (a new
commit/push) rather than redeploying.

Required environment variables (Project Settings → Environment Variables):

| Name | Value |
|---|---|
| `GEMINI_API_KEY` | Your Gemini API key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey) — starts with `AIzaSy` |
| `GEMINI_MODEL` | `gemini-3.5-flash` (optional — this is already the code default) |
| `GEMINI_CLASSIFY_MODEL` | `gemini-3.5-flash-lite` (optional — fast model used to classify news headlines) |

Do not set `PORT` on Vercel — that's only used by the local Express dev server.

If a Gemini model name is ever retired, the API does not break — it falls back through a
chain of alternatives and, failing that, asks the API which models the key can actually
call and uses the closest match.

## Structure

- `app/src/` — React frontend (pages, components, hooks)
- `app/server/` — local-only Express dev server
- `api/` — Vercel serverless function entrypoints (must be at the repo root)
- `app/api/_lib/` — the actual API implementation, shared by the serverless
  functions and the Express dev server (`handlers.js` = routes, `core.js` = Gemini
  and live-news logic)
- `tests/`, `app/tests/` — `npm test` at the repo root runs both
- `backups/` — snapshots of earlier versions of key files, kept for reference
- `STRATEGY.md` — original product strategy document
