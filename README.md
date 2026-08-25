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

This repo's actual project root is `app/`, not the repo root — Vercel's **Root
Directory** project setting must be set to `app` (Project Settings → General → Root
Directory). Note: clicking **Redeploy** on an existing deployment replays that
deployment's original build snapshot and will *not* pick up a Root Directory change —
after changing it, trigger a fresh deployment (a new commit/push) rather than redeploying.

Required environment variables (Project Settings → Environment Variables):

| Name | Value |
|---|---|
| `GEMINI_API_KEY` | Your Gemini API key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey) — starts with `AIzaSy` |
| `GEMINI_MODEL` | `gemini-3.5-flash` (optional — this is already the code default) |
| `GEMINI_CLASSIFY_MODEL` | `gemini-3.5-flash-lite` (optional — fast model used to classify news headlines) |

Do not set `PORT` on Vercel — that's only used by the local Express dev server.

There is deliberately no `vercel.json` at the repo root: the serverless functions live in
`app/api/`, so Vercel must treat `app/` as the project root for them to be deployed at all.
Routing config lives in [`app/vercel.json`](app/vercel.json).

If a Gemini model name is ever retired, the API does not break — it falls back through a
chain of alternatives and, failing that, asks the API which models the key can actually
call and uses the closest match.

## Structure

- `app/src/` — React frontend (pages, components, hooks)
- `app/server/` — local-only Express dev server
- `app/api/` — Vercel serverless functions (production), sharing logic with the
  Express server via `app/api/_lib/core.js`
- `backups/` — snapshots of earlier versions of key files, kept for reference
- `STRATEGY.md` — original product strategy document
