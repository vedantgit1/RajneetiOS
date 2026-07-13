import { dailyBrief, complaints as seedComplaints, promises as seedPromises, type Complaint, type Promise as PromiseItem } from "../data/mockData";
import {
  AlertTriangle,
  Clock,
  Users,
  Newspaper,
  Sparkles,
  ChevronRight,
  Volume2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "../context/ProfileContext";
import { useLocalCollection } from "../hooks/useLocalCollection";

const iconFor = {
  urgent: AlertTriangle,
  pending: Clock,
  relationship: Users,
  opposition: Newspaper,
  opportunity: Sparkles,
} as const;

const dotFor = {
  urgent: "bg-rose-400",
  pending: "bg-gold-400",
  relationship: "bg-azure-400",
  opposition: "bg-rose-400",
  opportunity: "bg-teal-400",
} as const;

const routeFor: Record<string, string> = {
  "Open Citizen Desk": "/app/citizen-desk",
  "Open Promise Ledger": "/app/ledger",
  "Open Relationships": "/app/relationships",
  "Open War Desk": "/app/war-desk",
  "Open Policy Radar": "/app/oracle",
};

export default function MorningBrief() {
  const navigate = useNavigate();
  const { profile } = useProfile();
  const today = new Date("2026-07-10").toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const lastName = profile?.fullName?.trim().split(/\s+/).pop();

  const { items: complaints } = useLocalCollection<Complaint>("rajniti_complaints", seedComplaints);
  const { items: promises } = useLocalCollection<PromiseItem>("rajniti_promises", seedPromises);

  const [topItem, ...restItems] = dailyBrief;
  const TopIcon = iconFor[topItem.type];

  const stuckPromises = promises.filter((p) => p.status === "stuck").length;
  const keptRatio = Math.round((promises.filter((p) => p.status === "done").length / promises.length) * 100);
  const closureRate = Math.round(
    (complaints.filter((c) => c.status === "resolved").length / complaints.length) * 100
  );

  return (
    <div className="mx-auto max-w-3xl px-10 py-12">
      <div className="mb-1 flex items-center gap-2 text-[12.5px] font-medium text-gold-400">
        <Sparkles size={13} />
        CHIEF OF STAFF · DAILY BRIEF
      </div>
      <h1 className="mb-1.5 text-[26px] font-semibold tracking-tight text-base-50">
        Good morning{lastName ? `, ${profile?.honorific} ${lastName}` : ""}.
      </h1>
      <p className="mb-7 text-[13.5px] text-base-400">
        {today}
        {profile?.constituency && ` · ${profile.constituency}${profile.state ? `, ${profile.state}` : ""}`}
        {stuckPromises > 0 && ` · ${stuckPromises} file${stuckPromises === 1 ? "" : "s"} need your voice`}
      </p>

      <div className="mb-6 grid grid-cols-3 gap-3">
        <Stat label="Promises kept" value={`${keptRatio}%`} hint="last 12 months" />
        <Stat label="Grievance closure" value={`${closureRate}%`} hint="last 30 days" />
        <Stat label="Election readiness" value="B+" hint="northern belt lagging" />
      </div>

      <div className="mb-6 flex items-center gap-3 rounded-xl border border-base-700/60 bg-base-900/40 px-4 py-3">
        <button className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-base-800 text-base-300 transition hover:text-gold-400">
          <Volume2 size={15} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="truncate text-[12.5px] text-base-300">
            "Here's what I'd prioritize today, and a suggested response to the opposition narrative."
          </div>
        </div>
        <div className="shrink-0 text-[10.5px] text-base-500">2 min audio</div>
      </div>

      {/* Single pinned priority — the one thing that actually needs a red flag */}
      <div className="mb-3 rounded-xl border-l-2 border-rose-400 bg-base-900/50 p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-400">
            <TopIcon size={15} />
          </div>
          <div className="flex-1">
            <div className="text-[13.5px] font-medium text-base-50">{topItem.title}</div>
            <div className="mt-1 text-[12.5px] leading-relaxed text-base-400">{topItem.detail}</div>
            <button
              onClick={() => navigate(routeFor[topItem.action] ?? "/app")}
              className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-rose-500/10 px-3 py-1.5 text-[11.5px] font-medium text-rose-400 transition hover:bg-rose-500/20"
            >
              {topItem.action}
              <ChevronRight size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Everything else — calm, scannable, not shouting */}
      <div className="overflow-hidden rounded-xl border border-base-700/60">
        {restItems.map((item, i) => {
          const Icon = iconFor[item.type];
          return (
            <button
              key={i}
              onClick={() => navigate(routeFor[item.action] ?? "/app")}
              className="flex w-full items-start gap-3 border-b border-base-800 bg-base-900/30 px-4 py-3.5 text-left transition last:border-b-0 hover:bg-base-900/60"
            >
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dotFor[item.type]}`} />
              <Icon size={14} className="mt-0.5 shrink-0 text-base-500" />
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-medium text-base-100">{item.title}</div>
                <div className="mt-0.5 truncate text-[12px] text-base-500">{item.detail}</div>
              </div>
              <ChevronRight size={14} className="mt-1 shrink-0 text-base-600" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-xl border border-base-700/60 bg-base-900/40 p-3.5">
      <div className="text-[10.5px] uppercase tracking-wide text-base-500">{label}</div>
      <div className="mt-1 text-[19px] font-semibold text-base-50">{value}</div>
      <div className="mt-0.5 text-[10.5px] text-base-500">{hint}</div>
    </div>
  );
}
