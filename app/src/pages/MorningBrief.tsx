import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "../context/ProfileContext";
import { useLocalCollection } from "../hooks/useLocalCollection";
import { useLiveNarratives } from "../hooks/useLiveNarratives";
import {
  type Complaint,
  type Promise as PromiseItem,
  type Contact,
  type NarrativeItem,
  todaysThought,
} from "../data/mockData";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Skeleton } from "../components/Skeleton";
import {
  Search,
  Mic,
  StickyNote,
  Sparkles,
  MapPin,
  Flame,
  AlertTriangle,
  FileEdit,
  Lightbulb,
  Landmark,
  ChevronRight,
  Mic2,
  Calendar,
  ScrollText,
  ExternalLink,
  CheckCircle,
  ShieldCheck,
} from "lucide-react";

const NAVY = "#0f1b3d";
const CREAM = "#f7f5ef";

function gradeFor(keptRatio: number | null, closureRate: number | null): { grade: string; hint: string } {
  if (keptRatio === null && closureRate === null) {
    return { grade: "—", hint: "Not enough data yet" };
  }
  const score = ((keptRatio ?? 50) + (closureRate ?? 50)) / 2;
  if (score >= 85) return { grade: "A", hint: "Strong delivery record" };
  if (score >= 70) return { grade: "B+", hint: "Solid, some gaps remain" };
  if (score >= 55) return { grade: "B", hint: "On track, needs attention" };
  if (score >= 40) return { grade: "C+", hint: "Falling behind on follow-through" };
  return { grade: "C", hint: "Significant backlog building" };
}

export default function MorningBrief() {
  const navigate = useNavigate();
  const { profile } = useProfile();
  const { items: complaints } = useLocalCollection<Complaint>("rajniti_complaints_v2", []);
  const { items: promises } = useLocalCollection<PromiseItem>("rajniti_promises_v2", []);
  const { items: contacts } = useLocalCollection<Contact>("rajniti_contacts_v2", []);
  const { narratives, loading: newsLoading } = useLiveNarratives(profile);

  const lastName = profile?.fullName?.trim().split(/\s+/).pop();
  const greetName = lastName ? `${profile?.honorific ?? ""} ${lastName}`.trim() : "there";
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const keptRatio = promises.length
    ? Math.round((promises.filter((p) => p.status === "done").length / promises.length) * 100)
    : null;
  const closureRate = complaints.length
    ? Math.round((complaints.filter((c) => c.status === "resolved").length / complaints.length) * 100)
    : null;
  const readiness = gradeFor(keptRatio, closureRate);

  const criticalComplaints = complaints.filter(
    (c) => c.status !== "resolved" && (c.urgency === "critical" || c.urgency === "high")
  );
  const stuckPromises = promises.filter((p) => p.status === "stuck");
  const needsAttentionContacts = contacts.filter(
    (c) => c.temperature === "cooling" || c.temperature === "cold" || c.temperature === "estranged"
  );
  const topNarrative =
    narratives?.find((n) => n.stage === "fire") ?? narratives?.find((n) => n.stage === "smolder") ?? null;

  const sentimentCounts = useMemo(() => {
    const list = narratives ?? [];
    const positive = list.filter((n) => n.sentiment === "positive").length;
    const neutral = list.filter((n) => n.sentiment === "neutral").length;
    const negative = list.filter((n) => n.sentiment === "negative").length;
    const total = list.length;
    return { positive, neutral, negative, total };
  }, [narratives]);

  const priorities = useMemo(() => {
    const items: { title: string; detail: string; action: string; onClick: () => void }[] = [];
    if (stuckPromises.length > 0) {
      items.push({
        title: `${stuckPromises.length} promise${stuckPromises.length === 1 ? "" : "s"} stuck beyond deadline`,
        detail: stuckPromises
          .slice(0, 2)
          .map((p) => p.title)
          .join(" · "),
        action: "Open Promise Ledger",
        onClick: () => navigate("/app/ledger"),
      });
    }
    if (needsAttentionContacts.length > 0) {
      const c = needsAttentionContacts[0];
      items.push({
        title: `Reconnect with ${c.name}`,
        detail: `${c.role} · marked ${c.temperature}`,
        action: "Open Relationships",
        onClick: () => navigate("/app/relationships"),
      });
    }
    if (topNarrative) {
      items.push({
        title: "Live narrative worth reviewing",
        detail: topNarrative.headline,
        action: "Open War Desk",
        onClick: () => navigate("/app/war-desk"),
      });
    }
    return items;
  }, [stuckPromises, needsAttentionContacts, topNarrative, navigate]);

  return (
    <div className="min-h-full" style={{ background: CREAM }}>
      {/* Top header bar */}
      <div className="flex items-center justify-between border-b border-black/5 bg-white px-8 py-3.5">
        <div className="flex items-center gap-2 text-[13px] text-slate-500">
          <MapPin size={14} className="text-slate-400" />
          <span className="font-medium text-slate-700">
            {profile?.constituency || "Your constituency"}
            {profile?.state ? `, ${profile.state}` : ""}
          </span>
          <span className="text-slate-300">|</span>
          <span>{today}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[12.5px] text-slate-400">
            <Search size={13} />
            Search anything…
            <kbd className="ml-2 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">⌘K</kbd>
          </div>
          <button
            onClick={() => navigate("/app/oracle")}
            className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-[12.5px] font-medium text-rose-500 transition hover:bg-rose-50"
          >
            <Mic2 size={13} /> Voice Brief
          </button>
          <button className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12.5px] font-medium text-slate-600 transition hover:bg-slate-50">
            <StickyNote size={13} /> Add Note
          </button>
          <button
            onClick={() => navigate("/app/oracle")}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium text-white transition hover:brightness-110"
            style={{ background: NAVY }}
          >
            <Sparkles size={13} /> AI Assistant
          </button>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-[13px] font-semibold text-slate-600">
            {profile?.fullName?.trim().charAt(0).toUpperCase() || "?"}
          </div>
        </div>
      </div>

      <div className="px-8 py-6">
        <h1 className="text-[26px] font-semibold tracking-tight text-slate-900">
          Good morning, {greetName}. <span className="align-middle">👋</span>
        </h1>
        <p className="mt-1 text-[13.5px] text-slate-500">Your political command center is ready.</p>

        {/* Stat row */}
        <div className="mt-6 grid grid-cols-4 gap-4">
          <StatCard icon="🤝" label="Promises Kept" value={keptRatio === null ? "—" : `${keptRatio}%`} hint={promises.length ? `${promises.length} tracked` : "No promises tracked yet"} hintColor="text-slate-400" />
          <StatCard icon="🛡️" label="Grievance Closure" value={closureRate === null ? "—" : `${closureRate}%`} hint={complaints.length ? `${complaints.length} logged` : "No complaints logged yet"} hintColor="text-slate-400" />
          <StatCard icon="🏛️" label="Election Readiness" value={readiness.grade} hint={readiness.hint} hintColor="text-slate-400" />
          <StatCard
            icon="📣"
            label="Media Sentiment"
            value={newsLoading ? "…" : sentimentCounts.total ? sentimentLabel(sentimentCounts) : "—"}
            hint={newsLoading ? "Fetching live coverage…" : sentimentCounts.total ? "from live news, right now" : "No live coverage found"}
            hintColor="text-slate-400"
          />
        </div>

        {/* Main grid */}
        <div className="mt-5 grid grid-cols-3 gap-4">
          {/* Left: On fire + priorities */}
          <div className="col-span-2 space-y-4">
            {topNarrative ? (
              <FireCard n={topNarrative} onOpen={() => navigate("/app/war-desk")} />
            ) : newsLoading ? (
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-16 rounded-full" />
                </div>
                <Skeleton className="mt-4 h-5 w-3/4" />
                <Skeleton className="mt-2 h-3 w-1/2" />
                <Skeleton className="mt-4 h-3 w-full" />
                <Skeleton className="mt-1.5 h-3 w-5/6" />
                <Skeleton className="mt-4 h-16 w-full rounded-xl" />
              </div>
            ) : (
              <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 text-[13px] font-medium text-emerald-600">
                  <CheckCircle size={15} /> No live alerts right now
                </div>
                <p className="mt-1.5 text-[12.5px] text-slate-500">
                  War Desk found no fire/smolder-level narratives in the latest live scan.
                </p>
              </div>
            )}

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500">
                <AlertTriangle size={13} className="text-rose-400" /> TODAY'S PRIORITIES
              </div>

              {criticalComplaints.length > 0 && (
                <div className="mb-2.5 rounded-xl border border-rose-100 bg-rose-50/50 p-3.5">
                  <div className="text-[13px] font-medium text-slate-800">
                    {criticalComplaints.length} critical grievance{criticalComplaints.length === 1 ? "" : "s"} need your call today
                  </div>
                  <div className="mt-1 text-[12px] text-slate-500">
                    {criticalComplaints
                      .slice(0, 3)
                      .map((c) => `${c.category} (${c.village})`)
                      .join(" · ")}
                  </div>
                  <button
                    onClick={() => navigate("/app/citizen-desk")}
                    className="mt-2 rounded-lg bg-rose-500 px-3 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-rose-600"
                  >
                    Open Citizen Desk
                  </button>
                </div>
              )}

              {priorities.length === 0 && criticalComplaints.length === 0 ? (
                <div className="py-6 text-center text-[12.5px] text-slate-400">
                  Nothing urgent logged right now — log a complaint or promise to start tracking.
                </div>
              ) : (
                priorities.map((p, i) => (
                  <PriorityRow
                    key={i}
                    icon={<ScrollText size={14} className="text-slate-400" />}
                    title={p.title}
                    detail={p.detail}
                    onClick={p.onClick}
                    last={i === priorities.length - 1}
                  />
                ))
              )}

              <button
                onClick={() => navigate("/app/ledger")}
                className="mt-3 flex items-center gap-1 text-[12px] font-medium text-slate-500 transition hover:text-slate-800"
              >
                View All Tasks <ChevronRight size={13} />
              </button>
            </div>
          </div>

          {/* Right: sentiment + quick actions */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="mb-3 text-[11.5px] font-semibold text-slate-500">PUBLIC SENTIMENT</div>
              {newsLoading ? (
                <div className="flex items-center gap-4">
                  <Skeleton className="h-[108px] w-[108px] rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                </div>
              ) : sentimentCounts.total === 0 ? (
                <div className="py-6 text-center text-[12.5px] text-slate-400">
                  No live coverage found to score right now.
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <SentimentDonut counts={sentimentCounts} />
                  <div className="flex-1 space-y-1.5">
                    <div className="text-[16px] font-semibold text-slate-800">{sentimentCounts.total} live stories</div>
                    <div className="mt-2 space-y-1 text-[11.5px]">
                      <LegendRow color="#2fa36b" label="Positive" value={`${sentimentCounts.positive}`} />
                      <LegendRow color="#e0a62e" label="Neutral" value={`${sentimentCounts.neutral}`} />
                      <LegendRow color="#e0554f" label="Negative" value={`${sentimentCounts.negative}`} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="mb-3 text-[11.5px] font-semibold text-slate-500">QUICK ACTIONS</div>
              <div className="grid grid-cols-2 gap-2">
                <QuickAction icon={<Mic size={13} />} label="Record Voice Note" onClick={() => navigate("/app/oracle")} />
                <QuickAction icon={<Sparkles size={13} />} label="Add New Promise" onClick={() => navigate("/app/ledger")} />
                <QuickAction icon={<Calendar size={13} />} label="Schedule Public Meeting" onClick={() => navigate("/app/relationships")} />
                <QuickAction icon={<Mic2 size={13} />} label="Generate Speech" onClick={() => navigate("/app/oracle")} />
                <QuickAction icon={<Landmark size={13} />} label="Check Scheme Status" onClick={() => navigate("/app/oracle")} full />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-4 grid grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-[11.5px] font-semibold text-slate-500">CONSTITUENCY SNAPSHOT</div>
            </div>
            <MiniConstituencyMap complaints={complaints} />
            <div className="mt-3 space-y-1.5 text-[12px]">
              <StatLine label="Total Issues" value={`${complaints.length}`} dot="#94a3b8" />
              <StatLine label="Open" value={`${complaints.filter((c) => c.status !== "resolved").length}`} dot="#e0a62e" />
              <StatLine label="In Progress" value={`${promises.filter((p) => p.status === "in_progress").length}`} dot="#3b7ddb" />
              <StatLine label="Resolved" value={`${complaints.filter((c) => c.status === "resolved").length}`} dot="#2fa36b" />
            </div>
            <button
              onClick={() => navigate("/app/constituency-map")}
              className="mt-3 w-full rounded-lg border border-slate-200 py-1.5 text-[12px] font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Explore Map
            </button>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-[11.5px] font-semibold text-slate-500">LIVE TOPICS</div>
              <span className="rounded-md border border-slate-200 px-2 py-0.5 text-[10.5px] text-slate-400">Google News</span>
            </div>
            {newsLoading ? (
              <div className="space-y-2.5 py-1">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/6" />
                <Skeleton className="h-3 w-5/6" />
              </div>
            ) : (narratives ?? []).length === 0 ? (
              <div className="py-6 text-center text-[12.5px] text-slate-400">No live coverage found.</div>
            ) : (
              <div className="space-y-2.5">
                {(narratives ?? []).slice(0, 5).map((n, i, arr) => (
                  <div key={n.id} className="flex items-center gap-2">
                    <span className="line-clamp-1 flex-1 text-[12px] text-slate-600">{n.headline}</span>
                    <div className="h-2 w-16 shrink-0 rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-rose-300"
                        style={{ width: `${100 - (i / arr.length) * 60}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-[11.5px] font-semibold text-slate-500">LIVE COVERAGE FEED</div>
              <span className="rounded-md border border-slate-200 px-2 py-0.5 text-[10.5px] text-slate-400">Real-time</span>
            </div>
            {newsLoading ? (
              <div className="space-y-2.5 py-1">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/6" />
                <Skeleton className="h-3 w-5/6" />
              </div>
            ) : (narratives ?? []).length === 0 ? (
              <div className="py-6 text-center text-[12.5px] text-slate-400">No live coverage found.</div>
            ) : (
              <div className="max-h-[140px] space-y-2 overflow-y-auto">
                {(narratives ?? []).slice(0, 4).map((n) => (
                  <a
                    key={n.id}
                    href={n.link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-start gap-1.5 border-b border-slate-50 pb-2 text-[11.5px] text-slate-600 last:border-b-0 hover:text-slate-900"
                  >
                    <ExternalLink size={11} className="mt-0.5 shrink-0 text-slate-300" />
                    <span className="line-clamp-2">{n.headline}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quote banner */}
        <div
          className="mt-4 flex items-center gap-5 rounded-2xl px-6 py-4 text-white"
          style={{ background: `linear-gradient(120deg, ${NAVY}, #1c2c5c)` }}
        >
          <Lightbulb size={22} className="shrink-0 text-amber-300" />
          <div className="flex-1">
            <div className="text-[13.5px] italic leading-relaxed text-white/90">"{todaysThought}"</div>
            <div className="mt-0.5 text-[11px] text-white/50">Today's thought · office of {profile?.honorific} {lastName}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function sentimentLabel(counts: { positive: number; neutral: number; negative: number }) {
  if (counts.positive >= counts.neutral && counts.positive >= counts.negative) return "Positive";
  if (counts.negative >= counts.neutral && counts.negative >= counts.positive) return "Negative";
  return "Neutral";
}

function FireCard({ n, onOpen }: { n: NarrativeItem; onOpen: () => void }) {
  const stageLabel = n.stage === "fire" ? "ON FIRE" : "SMOLDERING";
  return (
    <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-rose-500">
          <Flame size={13} /> {stageLabel}
        </div>
        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[10.5px] font-medium text-rose-500">
          LIVE
        </span>
      </div>
      <h3 className="text-[15.5px] font-semibold text-slate-900">"{n.headline}"</h3>
      <div className="mt-1 text-[11.5px] text-slate-400">
        {n.source} · detected {n.detectedAt}
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-slate-600">{n.summary}</p>

      <div className="mt-3 rounded-xl bg-rose-50/70 p-3.5">
        <div className="mb-1 text-[11.5px] font-semibold text-rose-500">AI SUGGESTED RESPONSE</div>
        <p className="text-[12.5px] leading-relaxed text-slate-700">{n.suggestedResponse}</p>
      </div>

      <div className="mt-3.5 flex gap-2">
        <button
          onClick={onOpen}
          className="flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12px] font-medium text-white transition hover:brightness-110"
          style={{ background: NAVY }}
        >
          <FileEdit size={12} /> Draft Full Response
        </button>
        {n.link && (
          <a
            href={n.link}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-slate-200 px-3.5 py-2 text-[12px] text-slate-600 transition hover:bg-slate-50"
          >
            Read Source
          </a>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  hint,
  hintColor,
}: {
  icon: string;
  label: string;
  value: string;
  hint: string;
  hintColor: string;
}) {
  const isEmpty = value === "—";
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-1.5 text-[11.5px] text-slate-500">
        <span>{icon}</span> {label}
      </div>
      {isEmpty ? (
        <div className="mt-2 flex items-center gap-1.5 text-slate-400">
          <ShieldCheck size={15} className="text-emerald-500" />
          <span className="text-[13px] font-medium text-slate-500">Ready</span>
        </div>
      ) : (
        <div className="mt-1.5 text-[22px] font-semibold text-slate-900">{value}</div>
      )}
      <div className={`mt-0.5 text-[11px] ${hintColor}`}>{hint}</div>
    </div>
  );
}

function PriorityRow({
  icon,
  title,
  detail,
  onClick,
  last,
}: {
  icon: React.ReactNode;
  title?: string;
  detail?: string;
  onClick: () => void;
  last?: boolean;
}) {
  if (!title) return null;
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-start gap-2.5 py-2.5 text-left ${last ? "" : "border-b border-slate-50"}`}
    >
      <span className="mt-0.5">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="text-[12.5px] font-medium text-slate-800">{title}</div>
        <div className="truncate text-[11.5px] text-slate-500">{detail}</div>
      </div>
    </button>
  );
}

function SentimentDonut({ counts }: { counts: { positive: number; neutral: number; negative: number; total: number } }) {
  const data = [
    { name: "Positive", value: counts.positive, color: "#2fa36b" },
    { name: "Neutral", value: counts.neutral, color: "#e0a62e" },
    { name: "Negative", value: counts.negative, color: "#e0554f" },
  ].filter((d) => d.value > 0);
  const pct = counts.total ? Math.round((counts.positive / counts.total) * 100) : 0;
  return (
    <div className="relative shrink-0" style={{ width: 108, height: 108 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" innerRadius={34} outerRadius={50} startAngle={90} endAngle={-270} stroke="none">
            {data.map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-[18px] font-bold text-slate-900">{pct}%</div>
      </div>
    </div>
  );
}

function LegendRow({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-1.5 text-slate-500">
        <span className="h-2 w-2 rounded-full" style={{ background: color }} />
        {label}
      </span>
      <span className="font-medium text-slate-700">{value}</span>
    </div>
  );
}

function QuickAction({
  icon,
  label,
  onClick,
  full,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  full?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-left text-[11.5px] text-slate-600 transition hover:bg-slate-50 ${
        full ? "col-span-2" : ""
      }`}
    >
      <span className="text-slate-400">{icon}</span>
      <span className="truncate">{label}</span>
    </button>
  );
}

function StatLine({ label, value, dot }: { label: string; value: string; dot: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-1.5 text-slate-500">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: dot }} />
        {label}
      </span>
      <span className="font-medium text-slate-700">{value}</span>
    </div>
  );
}

function MiniConstituencyMap({ complaints }: { complaints: Complaint[] }) {
  const positions = [
    { x: 30, y: 20 },
    { x: 62, y: 22 },
    { x: 78, y: 48 },
    { x: 48, y: 50 },
    { x: 20, y: 60 },
    { x: 55, y: 80 },
  ];

  const groups = new Map<string, Complaint[]>();
  for (const c of complaints) {
    const key = c.village || "Unspecified";
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  const villages = [...groups.entries()].map(([village, items]) => ({
    village,
    count: items.length,
    unresolvedRatio: items.filter((i) => i.status !== "resolved").length / items.length,
  }));
  const maxCount = Math.max(1, ...villages.map((v) => v.count));

  const colorFor = (v: { count: number; unresolvedRatio: number }) => {
    const score = (v.count / maxCount) * 0.5 + v.unresolvedRatio * 0.5;
    if (score > 0.66) return "#e0554f";
    if (score > 0.33) return "#e0a62e";
    return "#2fa36b";
  };

  if (villages.length === 0) {
    return (
      <div className="flex h-[150px] flex-col items-center justify-center rounded-xl bg-slate-50 text-center text-[11.5px] text-slate-400">
        No complaints logged yet —
        <br />
        map populates from Citizen Desk entries.
      </div>
    );
  }

  return (
    <div className="relative h-[150px] rounded-xl bg-slate-50">
      {villages.map((v, i) => {
        const pos = positions[i % positions.length];
        return (
          <div
            key={v.village}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full opacity-80"
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              width: 22 + (v.count / maxCount) * 34,
              height: 22 + (v.count / maxCount) * 34,
              background: colorFor(v),
            }}
            title={v.village}
          />
        );
      })}
      {villages.map((v, i) => {
        const pos = positions[i % positions.length];
        return (
          <div
            key={`${v.village}-label`}
            className="absolute -translate-x-1/2 translate-y-3 whitespace-nowrap text-[9px] text-slate-500"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          >
            {v.village}
          </div>
        );
      })}
    </div>
  );
}
