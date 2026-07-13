import { useEffect, useState } from "react";
import { Sparkles, Send, FileText, Share2, Mic, Loader2, AlertTriangle, Landmark, ExternalLink, ChevronRight } from "lucide-react";
import { useProfile } from "../context/ProfileContext";
import { useLocalCollection } from "../hooks/useLocalCollection";
import type { OfficeProfile } from "../types/profile";
import type { Complaint, Promise as PromiseItem, Contact } from "../data/mockData";

async function askOracle(
  query: string,
  profile: OfficeProfile | null,
  records: { complaints: Complaint[]; promises: PromiseItem[]; contacts: Contact[] }
): Promise<{ text: string; model?: string }> {
  const res = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, profile, records }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "The Oracle failed to respond.");
  }
  return data;
}

interface PolicyItem {
  title: string;
  source: string;
  pubDate: string | null;
  link: string;
}

export default function Oracle() {
  const { profile } = useProfile();
  const { items: complaints } = useLocalCollection<Complaint>("rajniti_complaints_v2", []);
  const { items: promises } = useLocalCollection<PromiseItem>("rajniti_promises_v2", []);
  const { items: contacts } = useLocalCollection<Contact>("rajniti_contacts_v2", []);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ text: string; model?: string } | null>(null);
  const [askedQuery, setAskedQuery] = useState("");

  const [policyItems, setPolicyItems] = useState<PolicyItem[] | null>(null);
  const [policyLoading, setPolicyLoading] = useState(false);

  const run = async (q: string) => {
    setQuery(q);
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const data = await askOracle(q, profile, { complaints, promises, contacts });
      setResult(data);
      setAskedQuery(q);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadPolicyRadar = async () => {
      setPolicyLoading(true);
      try {
        const params = new URLSearchParams();
        if (profile?.state) params.set("state", profile.state);
        if (profile?.constituency) params.set("constituency", profile.constituency);
        const res = await fetch(`/api/policy-radar?${params.toString()}`);
        const data = await res.json();
        if (res.ok) setPolicyItems(data.items ?? []);
      } catch {
        setPolicyItems(null);
      } finally {
        setPolicyLoading(false);
      }
    };
    loadPolicyRadar();
  }, [profile?.state, profile?.constituency]);

  const examples = [
    "Prepare a speech on farmer insurance for tomorrow's public meeting",
    "Summarize every government order related to MSMEs this year",
    "What did I say about education in the last three years?",
  ];

  return (
    <div className="mx-auto max-w-3xl px-10 py-10">
      <div className="mb-1 flex items-center gap-2 text-[12.5px] font-medium text-gold-400">
        <Sparkles size={13} />
        THE ORACLE · RESEARCH & SPEECH ENGINE
      </div>
      <h1 className="mb-6 text-[22px] font-semibold tracking-tight text-base-50">
        Ask anything. Get an answer with receipts.
      </h1>

      <div className="mb-4 flex items-center gap-2 rounded-xl border border-base-700 bg-base-900/60 px-4 py-3">
        <Sparkles size={15} className="text-gold-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && query && run(query)}
          placeholder="Prepare a speech on farmer insurance…"
          className="flex-1 bg-transparent text-[13.5px] text-base-100 placeholder:text-base-500 outline-none"
        />
        <button className="rounded-lg p-1.5 text-base-400 hover:bg-base-800 hover:text-base-200">
          <Mic size={15} />
        </button>
        <button
          onClick={() => query && run(query)}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-lg bg-gold-500 px-3 py-1.5 text-[12px] font-medium text-base-950 hover:bg-gold-400 disabled:opacity-50"
        >
          <Send size={12} /> Ask
        </button>
      </div>

      {!result && !loading && !error && (
        <>
          <div className="mb-6 space-y-1.5">
            <div className="text-[11px] uppercase tracking-wide text-base-500">Try asking</div>
            {examples.map((ex) => (
              <button
                key={ex}
                onClick={() => run(ex)}
                className="block w-full rounded-lg px-3 py-2 text-left text-[13px] text-base-300 transition hover:bg-base-900/60"
              >
                "{ex}"
              </button>
            ))}
          </div>

          {(policyLoading || (policyItems && policyItems.length > 0)) && (
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-base-500">
                <Landmark size={11} />
                Live policy radar{profile?.state ? ` · ${profile.state}` : ""}
              </div>
              {policyLoading && (
                <div className="flex items-center gap-2 py-3 text-[12.5px] text-base-500">
                  <Loader2 size={13} className="animate-spin" /> Scanning schemes & government orders…
                </div>
              )}
              <div className="space-y-1.5">
                {(policyItems ?? []).map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-lg border border-base-700/50 bg-base-900/30 px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] text-base-200">{item.title}</div>
                      <div className="text-[10.5px] text-base-500">{item.source}</div>
                    </div>
                    <button
                      onClick={() => run(`What does this mean for my constituency: "${item.title}"?`)}
                      className="flex shrink-0 items-center gap-1 rounded-md bg-base-800 px-2 py-1 text-[11px] text-base-300 transition hover:bg-base-700"
                    >
                      Ask Oracle <ChevronRight size={11} />
                    </button>
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 rounded-md p-1 text-base-500 transition hover:text-base-300"
                    >
                      <ExternalLink size={12} />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {loading && (
        <div className="flex items-center gap-2 py-10 text-[13px] text-base-400">
          <Loader2 size={15} className="animate-spin" />
          Searching the graph — public corpus, your speech archive, constituency data…
        </div>
      )}

      {error && !loading && (
        <div className="fade-up rounded-xl border border-rose-500/30 bg-rose-500/5 p-4">
          <div className="mb-1 flex items-center gap-1.5 text-[12.5px] font-medium text-rose-400">
            <AlertTriangle size={13} /> The Oracle couldn't respond
          </div>
          <p className="text-[12.5px] leading-relaxed text-base-300">{error}</p>
          {error.includes("GEMINI_API_KEY") && (
            <p className="mt-2 text-[11.5px] text-base-500">
              Add your key to <code className="rounded bg-base-800 px-1 py-0.5">app/server/.env</code>{" "}
              (copy from <code className="rounded bg-base-800 px-1 py-0.5">.env.example</code>) and restart the
              API server.
            </p>
          )}
        </div>
      )}

      {result && !loading && (
        <div className="fade-up">
          <div className="mb-3 text-[12.5px] text-base-500">"{askedQuery}"</div>
          <div className="mb-4 rounded-xl border border-base-700/60 bg-base-900/50 p-4 whitespace-pre-line text-[13.5px] leading-relaxed text-base-100">
            {result.text}
          </div>

          {result.model && (
            <div className="mb-4 text-[11px] text-base-500">Generated by {result.model} · grounded in office knowledge graph</div>
          )}

          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 rounded-lg bg-base-50 px-3.5 py-1.5 text-[12px] font-medium text-base-950 hover:bg-white">
              <FileText size={12} /> Export as speech
            </button>
            <button className="flex items-center gap-1.5 rounded-lg border border-base-600 px-3.5 py-1.5 text-[12px] text-base-300 hover:bg-base-850">
              <Share2 size={12} /> Generate tweet thread
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
