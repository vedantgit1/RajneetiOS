import type { NarrativeItem } from "../data/mockData";
import { useProfile } from "../context/ProfileContext";
import { useLiveNarratives } from "../hooks/useLiveNarratives";
import { SkeletonDark } from "../components/Skeleton";
import {
  Flame,
  Radio,
  Sparkle,
  TrendingUp,
  TrendingDown,
  Minus,
  ExternalLink,
  Loader2,
  RefreshCw,
} from "lucide-react";

const stageMeta = {
  fire: { label: "On fire", color: "text-rose-400", bg: "bg-rose-500/10", ring: "border-rose-500/30", icon: Flame },
  smolder: { label: "Smoldering", color: "text-gold-400", bg: "bg-gold-500/10", ring: "border-gold-500/30", icon: Radio },
  spark: { label: "Spark", color: "text-azure-400", bg: "bg-azure-500/10", ring: "border-azure-500/30", icon: Sparkle },
};

const sentimentIcon = {
  negative: { icon: TrendingDown, color: "text-rose-400" },
  positive: { icon: TrendingUp, color: "text-teal-400" },
  neutral: { icon: Minus, color: "text-base-400" },
};

export default function WarDesk() {
  const { profile } = useProfile();
  const { narratives, loading, error, refetch } = useLiveNarratives(profile);

  const list = narratives ?? [];
  const grouped = {
    fire: list.filter((n) => n.stage === "fire"),
    smolder: list.filter((n) => n.stage === "smolder"),
    spark: list.filter((n) => n.stage === "spark"),
  };

  return (
    <div className="mx-auto max-w-4xl px-10 py-10">
      <div className="mb-1 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[12.5px] font-medium text-rose-400">
          <Flame size={13} />
          WAR DESK · POLITICAL INTELLIGENCE
        </div>
        <button
          onClick={refetch}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-lg border border-base-700 px-2.5 py-1 text-[11px] text-base-400 transition hover:border-base-600 hover:text-base-200 disabled:opacity-50"
        >
          <RefreshCw size={11} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>
      <h1 className="mb-2 text-[24px] font-semibold tracking-tight text-base-50">
        What's burning, what's smoldering, what they're saying.
      </h1>
      <p className="mb-6 text-[13.5px] text-base-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
          Live from Google News
          {profile?.constituency ? ` · ${profile.constituency}${profile.state ? `, ${profile.state}` : ""}` : ""}
        </span>
      </p>

      {error && (
        <div className="mb-6 rounded-lg border border-gold-500/25 bg-gold-500/5 px-3.5 py-2.5 text-[12px] text-gold-400">
          {error} — try refreshing, or check your connection.
        </div>
      )}

      {list.length === 0 && !loading && !error && (
        <div className="rounded-2xl border border-base-700/60 bg-base-900/40 px-6 py-14 text-center text-[13px] text-base-400">
          No relevant live coverage found for this query right now.
        </div>
      )}

      {loading && !narratives && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[12px] text-base-500">
            <Loader2 size={13} className="animate-spin" />
            Pulling live coverage{profile?.constituency ? ` for ${profile.constituency}` : ""}…
          </div>
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-2xl border border-base-700/60 bg-base-900/60 p-5">
              <SkeletonDark className="h-4 w-3/4" />
              <SkeletonDark className="mt-2 h-3 w-1/3" />
              <SkeletonDark className="mt-3 h-3 w-full" />
              <SkeletonDark className="mt-1.5 h-3 w-5/6" />
              <SkeletonDark className="mt-3 h-14 w-full rounded-lg" />
            </div>
          ))}
        </div>
      )}

      {(["fire", "smolder", "spark"] as const).map((stage) => {
        if (grouped[stage].length === 0) return null;
        const meta = stageMeta[stage];
        return (
          <div key={stage} className="mb-8">
            <div className={`mb-3 flex items-center gap-1.5 text-[12px] font-medium ${meta.color}`}>
              <meta.icon size={13} />
              {meta.label.toUpperCase()}
            </div>
            <div className="space-y-3">
              {grouped[stage].map((n) => (
                <NarrativeCard key={n.id} n={n} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function NarrativeCard({ n }: { n: NarrativeItem }) {
  const meta = stageMeta[n.stage];
  const sent = sentimentIcon[n.sentiment];
  return (
    <div className={`rounded-2xl border bg-base-900/60 p-5 ${meta.ring}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-[14.5px] font-medium text-base-50">{n.headline}</h3>
            <sent.icon size={13} className={sent.color} />
          </div>
          <div className="mt-1 text-[11.5px] text-base-500">
            {n.source} · {n.reach} · detected {n.detectedAt}
          </div>
          <p className="mt-2.5 text-[13px] leading-relaxed text-base-300">{n.summary}</p>

          <div className={`mt-3 rounded-lg ${meta.bg} p-3`}>
            <div className={`mb-1 flex items-center gap-1.5 text-[11.5px] font-medium ${meta.color}`}>
              <Sparkle size={12} /> Suggested response
            </div>
            <p className="text-[12.5px] leading-relaxed text-base-200">{n.suggestedResponse}</p>
          </div>

          <div className="mt-3 flex gap-2">
            {n.link ? (
              <a
                href={n.link}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-lg bg-base-50 px-3.5 py-1.5 text-[12px] font-medium text-base-950 transition hover:bg-white"
              >
                <ExternalLink size={12} /> Read source
              </a>
            ) : (
              <button className="rounded-lg border border-base-600 px-3.5 py-1.5 text-[12px] text-base-300 transition hover:bg-base-850">
                View source clips
              </button>
            )}
            <button className="rounded-lg px-3.5 py-1.5 text-[12px] text-base-500 transition hover:text-base-300">
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
