import { useMemo, useState } from "react";
import { type Complaint } from "../data/mockData";
import { useProfile } from "../context/ProfileContext";
import { useLocalCollection } from "../hooks/useLocalCollection";
import { MapPin, Info } from "lucide-react";

interface VillageStat {
  village: string;
  total: number;
  resolved: number;
  resolutionRate: number;
  attentionScore: number;
}

function attentionColor(score: number) {
  if (score >= 70) return { dot: "bg-rose-500", text: "text-rose-400" };
  if (score >= 45) return { dot: "bg-gold-500", text: "text-gold-400" };
  if (score >= 20) return { dot: "bg-azure-500", text: "text-azure-400" };
  return { dot: "bg-teal-500", text: "text-teal-400" };
}

// Deterministic grid layout for however many villages actually exist
function layoutFor(index: number, count: number) {
  const cols = Math.max(2, Math.ceil(Math.sqrt(count)));
  const row = Math.floor(index / cols);
  const col = index % cols;
  const rows = Math.ceil(count / cols);
  return {
    x: ((col + 0.5) / cols) * 80 + 10,
    y: ((row + 0.5) / rows) * 80 + 10,
  };
}

export default function ConstituencyMap() {
  const { profile } = useProfile();
  const { items: complaints } = useLocalCollection<Complaint>("rajniti_complaints_v2", []);
  const [selectedVillage, setSelectedVillage] = useState<string | null>(null);

  const villageStats: VillageStat[] = useMemo(() => {
    const groups = new Map<string, Complaint[]>();
    for (const c of complaints) {
      const key = c.village || "Unspecified";
      groups.set(key, [...(groups.get(key) ?? []), c]);
    }
    const maxTotal = Math.max(1, ...[...groups.values()].map((g) => g.length));
    return [...groups.entries()]
      .map(([village, items]) => {
        const resolved = items.filter((i) => i.status === "resolved").length;
        const resolutionRate = Math.round((resolved / items.length) * 100);
        const unresolvedRatio = (items.length - resolved) / items.length;
        const volumeRatio = items.length / maxTotal;
        const attentionScore = Math.round((unresolvedRatio * 0.6 + volumeRatio * 0.4) * 100);
        return { village, total: items.length, resolved, resolutionRate, attentionScore };
      })
      .sort((a, b) => b.attentionScore - a.attentionScore);
  }, [complaints]);

  const selected = villageStats.find((v) => v.village === selectedVillage) ?? villageStats[0] ?? null;

  return (
    <div className="flex h-full">
      <div className="flex-1 border-r border-base-700/60 p-8">
        <div className="mb-1 flex items-center gap-2 text-[12.5px] font-medium text-azure-400">
          <MapPin size={13} />
          CONSTITUENCY INTELLIGENCE · LIVING MAP
        </div>
        <h1 className="mb-6 text-[22px] font-semibold tracking-tight text-base-50">
          Attention heatmap{profile?.constituency ? ` — ${profile.constituency}` : ""}
        </h1>

        {villageStats.length === 0 ? (
          <div className="flex h-[460px] flex-col items-center justify-center rounded-2xl border border-base-700/60 bg-base-900/40 text-center">
            <MapPin size={26} className="mb-3 text-base-600" />
            <div className="text-[13px] font-medium text-base-300">No complaints logged yet</div>
            <p className="mt-1 max-w-xs text-[12px] text-base-500">
              This map builds itself from real complaints logged in Citizen Desk — grouped by village,
              nothing pre-filled.
            </p>
          </div>
        ) : (
          <div className="relative h-[460px] rounded-2xl border border-base-700/60 bg-[radial-gradient(circle_at_50%_40%,rgba(59,125,219,0.06),transparent_60%)] bg-base-900/40">
            <svg className="absolute inset-0 h-full w-full opacity-[0.15]">
              <defs>
                <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="white" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>

            {villageStats.map((v, i) => {
              const pos = layoutFor(i, villageStats.length);
              const tone = attentionColor(v.attentionScore);
              const active = selected?.village === v.village;
              return (
                <button
                  key={v.village}
                  onClick={() => setSelectedVillage(v.village)}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <div
                    className={`flex items-center justify-center rounded-full ${tone.dot} ${
                      active ? "ring-4 ring-white/30" : ""
                    }`}
                    style={{
                      width: 24 + v.attentionScore / 1.8,
                      height: 24 + v.attentionScore / 1.8,
                      opacity: 0.85,
                    }}
                  />
                  <div className="mt-1.5 whitespace-nowrap text-[10.5px] text-base-300">{v.village}</div>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-4 flex items-center gap-4 text-[11px] text-base-400">
          <Legend color="bg-rose-500" label="Critical attention" />
          <Legend color="bg-gold-500" label="Needs attention" />
          <Legend color="bg-azure-500" label="Stable" />
          <Legend color="bg-teal-500" label="Healthy" />
        </div>

        <div className="mt-6 flex items-start gap-2 rounded-xl border border-base-700/60 bg-base-900/30 p-3.5 text-[12px] text-base-500">
          <Info size={14} className="mt-0.5 shrink-0" />
          Attention score = complaint volume + share unresolved, computed live from Citizen Desk. Visit-tracking
          and tour recommendations aren't wired yet — that needs a calendar integration.
        </div>
      </div>

      <div className="w-[380px] shrink-0 overflow-y-auto p-6">
        {selected ? (
          <>
            <div className="mb-4 rounded-xl border border-base-700/60 bg-base-900/50 p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[14.5px] font-semibold text-base-50">{selected.village}</h2>
                <span className={`text-[11px] font-medium ${attentionColor(selected.attentionScore).text}`}>
                  {selected.attentionScore} attention score
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
                <MiniStat label="Total complaints" value={`${selected.total}`} />
                <MiniStat label="Resolution rate" value={`${selected.resolutionRate}%`} />
                <MiniStat label="Resolved" value={`${selected.resolved}`} />
                <MiniStat label="Open" value={`${selected.total - selected.resolved}`} />
              </div>
            </div>

            <div className="mb-4">
              <div className="mb-2 text-[11px] uppercase tracking-wide text-base-500">Ranked by urgency</div>
              <div className="space-y-1.5">
                {villageStats.map((v) => (
                  <button
                    key={v.village}
                    onClick={() => setSelectedVillage(v.village)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[12.5px] transition ${
                      selected.village === v.village ? "bg-base-850" : "hover:bg-base-900/60"
                    }`}
                  >
                    <span className="text-base-200">{v.village}</span>
                    <span className={attentionColor(v.attentionScore).text}>{v.attentionScore}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-center text-[12.5px] text-base-500">
            Log complaints in Citizen Desk to see village-level attention data here.
          </div>
        )}
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      {label}
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-base-850 px-3 py-2">
      <div className="text-[10px] text-base-500">{label}</div>
      <div className="text-[13px] font-medium text-base-100">{value}</div>
    </div>
  );
}
