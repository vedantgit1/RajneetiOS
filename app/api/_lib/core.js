// Shared Gemini + live-news logic, used by both the local Express dev server
// (server/index.js) and the Vercel serverless functions (api/*.js). Single
// source of truth — no duplicated prompts or retry logic between the two
// deployment targets.
//
// Reads config from process.env directly. Locally, server/index.js loads
// server/.env via dotenv before this module is imported. On Vercel, these
// come from the project's Environment Variables (Project Settings →
// Environment Variables) — no .env file is used or needed in production.
import { GoogleGenAI } from "@google/genai";
import { XMLParser } from "fast-xml-parser";

export const apiKey = process.env.GEMINI_API_KEY;
export const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";
export const FALLBACK_MODEL = "gemini-3.1-flash-lite";
// Headline classification is a simple labeling task — the lite model handles it
// well and responds in ~1s instead of 10-30s, which is what makes the dashboard
// feel instant. Speech/research generation (/api/ask) keeps the full model.
export const CLASSIFY_MODEL = "gemini-3.1-flash-lite";

export const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

// Simple in-memory TTL cache so repeat dashboard loads don't re-pay the
// news-fetch + classification latency. Keyed by query string. Note: on
// Vercel each serverless instance has its own memory and cold starts reset
// it, so this cache only helps within a single warm instance's lifetime —
// still a real win, just not a shared/global cache across all instances.
const CACHE_TTL_MS = 10 * 60 * 1000;
const responseCache = new Map();

export function cacheGet(key) {
  const hit = responseCache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;
  responseCache.delete(key);
  return null;
}

export function cacheSet(key, value) {
  responseCache.set(key, { at: Date.now(), value });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateWithRetry(contents, config, preferredModel = MODEL) {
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

export function parseJsonLoose(text) {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  return JSON.parse(cleaned);
}

// --- Live news (Google News RSS — free, keyless) ---
const xmlParser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });

export async function fetchGoogleNews(query, limit = 8) {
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
export function buildOfficeContext(profile, records) {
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
