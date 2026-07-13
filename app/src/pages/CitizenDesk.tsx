import { useState } from "react";
import { type Complaint, type Urgency } from "../data/mockData";
import { useProfile } from "../context/ProfileContext";
import { useLocalCollection } from "../hooks/useLocalCollection";
import {
  MessageCircle,
  Phone,
  Users2,
  FileText,
  MapPin,
  Sparkles,
  CheckCircle2,
  Send,
  Copy,
  Plus,
  Inbox,
  X,
} from "lucide-react";

const channelIcon = {
  WhatsApp: MessageCircle,
  Call: Phone,
  Meeting: Users2,
  Letter: FileText,
};

const urgencyTone: Record<Urgency, string> = {
  critical: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  high: "bg-gold-500/15 text-gold-400 border-gold-500/30",
  medium: "bg-azure-500/15 text-azure-400 border-azure-500/30",
  low: "bg-base-700/60 text-base-300 border-base-600",
};

const CATEGORY_DEPARTMENT: Record<string, string> = {
  "Drinking Water": "PHED / Water Board",
  Roads: "PWD",
  Pension: "Social Welfare",
  Certificates: "Revenue Dept",
  "Crop Insurance": "Agriculture Dept",
  Electricity: "Municipal Electrical",
  Healthcare: "Health Dept",
  Education: "Education Dept",
  Housing: "Housing Board",
  Other: "General Administration",
};

function newId() {
  return `C-${Date.now().toString(36).toUpperCase()}`;
}

export default function CitizenDesk() {
  const { profile } = useProfile();
  const { items: complaints, setItems: setComplaints } = useLocalCollection<Complaint>(
    "rajniti_complaints_v2",
    []
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const selected = complaints.find((c) => c.id === selectedId) ?? complaints[0] ?? null;

  const updateStatus = (id: string, status: Complaint["status"]) => {
    setComplaints((items) => items.map((c) => (c.id === id ? { ...c, status } : c)));
  };

  const addComplaint = (draft: {
    citizen: string;
    village: string;
    category: string;
    channel: Complaint["channel"];
    urgency: Urgency;
    text: string;
    language: string;
  }) => {
    const complaint: Complaint = {
      id: newId(),
      citizen: draft.citizen || "Unnamed constituent",
      phone: "—",
      village: draft.village || profile?.constituency || "—",
      ward: profile?.constituency || "—",
      category: draft.category,
      channel: draft.channel,
      text: draft.text,
      language: draft.language,
      urgency: draft.urgency,
      status: "new",
      daysOpen: 0,
      department: CATEGORY_DEPARTMENT[draft.category] || "General Administration",
      aiAction: `Route to ${CATEGORY_DEPARTMENT[draft.category] || "the relevant department"} and acknowledge the citizen.`,
      receivedAt: "Just now",
    };
    setComplaints((items) => [complaint, ...items]);
    setSelectedId(complaint.id);
    setShowForm(false);
  };

  return (
    <div className="flex h-full">
      {/* List */}
      <div className="flex w-[380px] shrink-0 flex-col border-r border-base-700/60">
        <div className="flex items-center justify-between border-b border-base-700/60 px-5 py-4">
          <div>
            <h1 className="text-[16px] font-semibold text-base-50">Citizen Desk</h1>
            <p className="text-[12px] text-base-400">
              Janata Desk · {profile?.constituency || "your constituency"}
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-500 text-base-950 transition hover:bg-gold-400"
            title="Log a new complaint"
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {complaints.length === 0 && (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <Inbox size={26} className="mb-3 text-base-600" />
              <div className="text-[13px] font-medium text-base-300">No complaints logged yet</div>
              <p className="mt-1 text-[12px] text-base-500">
                Log the first real grievance as it comes in — by phone, WhatsApp, or in person.
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="mt-3 rounded-lg bg-gold-500 px-3.5 py-1.5 text-[12px] font-medium text-base-950 hover:bg-gold-400"
              >
                Log a complaint
              </button>
            </div>
          )}
          {complaints.map((c) => {
            const Icon = channelIcon[c.channel];
            const active = selected?.id === c.id;
            const isResolved = c.status === "resolved";
            return (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`flex w-full flex-col gap-1.5 border-b border-base-800 px-5 py-3.5 text-left transition ${
                  active ? "bg-base-850" : "hover:bg-base-900/60"
                } ${isResolved ? "opacity-50" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon size={13} className="text-base-400" />
                    <span className="text-[13px] font-medium text-base-100">{c.citizen}</span>
                  </div>
                  <span className="text-[10.5px] text-base-500">{c.receivedAt}</span>
                </div>
                <div className="line-clamp-1 text-[12px] text-base-400">{c.text}</div>
                <div className="flex items-center gap-1.5">
                  <span className={`rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${urgencyTone[c.urgency]}`}>
                    {c.urgency}
                  </span>
                  <span className="rounded-full bg-base-800 px-1.5 py-0.5 text-[10px] text-base-400">{c.category}</span>
                  {isResolved && (
                    <span className="ml-auto flex items-center gap-1 text-[10px] text-teal-400">
                      <CheckCircle2 size={11} /> Resolved
                    </span>
                  )}
                  {c.status === "routed" && (
                    <span className="ml-auto text-[10px] text-azure-400">Routed</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Detail */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        {!selected && !showForm && (
          <div className="flex h-full items-center justify-center text-[13px] text-base-500">
            Select a complaint, or log a new one to get started.
          </div>
        )}
        {selected && (
          <div className="mx-auto max-w-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-[11px] text-base-500">
                  <span>{selected.id}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <MapPin size={11} />
                    {selected.village}
                    {profile?.constituency ? ` · ${profile.constituency}` : ""}
                  </span>
                </div>
                <h2 className="mt-1 text-[19px] font-semibold text-base-50">{selected.citizen}</h2>
              </div>
              <span className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${urgencyTone[selected.urgency]}`}>
                {selected.urgency} priority
              </span>
            </div>

            <div className="rounded-xl border border-base-700/60 bg-base-900/50 p-4">
              <div className="mb-2 flex items-center gap-2 text-[11px] text-base-500">
                {(() => {
                  const Icon = channelIcon[selected.channel];
                  return <Icon size={12} />;
                })()}
                {selected.channel} · {selected.language} · {selected.daysOpen === 0 ? "today" : `${selected.daysOpen} days open`}
              </div>
              <div className="text-[14px] leading-relaxed text-base-100">{selected.text}</div>
            </div>

            <div className="mt-5 rounded-xl border border-teal-500/25 bg-teal-500/5 p-4">
              <div className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-teal-400">
                <Sparkles size={13} /> Suggested action
              </div>
              <div className="text-[13px] leading-relaxed text-base-200">{selected.aiAction}</div>
              <div className="mt-1.5 text-[11.5px] text-base-500">Routing to: {selected.department}</div>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <button
                onClick={() => updateStatus(selected.id, "routed")}
                disabled={selected.status !== "new"}
                className="flex items-center gap-1.5 rounded-lg bg-gold-500 px-4 py-2 text-[12.5px] font-medium text-base-950 transition hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send size={13} /> {selected.status === "new" ? "Approve & send to department" : "Sent to department"}
              </button>
              <button className="flex items-center gap-1.5 rounded-lg border border-base-600 px-4 py-2 text-[12.5px] text-base-300 transition hover:bg-base-850">
                <Copy size={13} /> Edit draft
              </button>
              <button
                onClick={() => updateStatus(selected.id, "resolved")}
                disabled={selected.status === "resolved"}
                className="ml-auto flex items-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] text-teal-400 transition hover:bg-teal-500/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCircle2 size={13} /> {selected.status === "resolved" ? "Resolved" : "Mark resolved"}
              </button>
            </div>

            <div className="mt-8 border-t border-base-800 pt-5">
              <div className="mb-2 text-[11px] uppercase tracking-wide text-base-500">Draft acknowledgment to citizen</div>
              <div className="rounded-xl bg-base-850 p-4 text-[13px] leading-relaxed text-base-300">
                {ackMessage(selected)}
              </div>
            </div>
          </div>
        )}
      </div>

      {showForm && <ComplaintForm onCancel={() => setShowForm(false)} onSubmit={addComplaint} />}
    </div>
  );
}

function ComplaintForm({
  onCancel,
  onSubmit,
}: {
  onCancel: () => void;
  onSubmit: (draft: {
    citizen: string;
    village: string;
    category: string;
    channel: Complaint["channel"];
    urgency: Urgency;
    text: string;
    language: string;
  }) => void;
}) {
  const [citizen, setCitizen] = useState("");
  const [village, setVillage] = useState("");
  const [category, setCategory] = useState("Drinking Water");
  const [channel, setChannel] = useState<Complaint["channel"]>("WhatsApp");
  const [urgency, setUrgency] = useState<Urgency>("medium");
  const [language, setLanguage] = useState("English");
  const [text, setText] = useState("");

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 px-6">
      <div className="w-full max-w-md rounded-2xl border border-base-700 bg-base-900 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[15px] font-semibold text-base-50">Log a complaint</h3>
          <button onClick={onCancel} className="text-base-500 hover:text-base-300">
            <X size={16} />
          </button>
        </div>
        <div className="space-y-3">
          <input
            value={citizen}
            onChange={(e) => setCitizen(e.target.value)}
            placeholder="Citizen name"
            className="w-full rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none focus:border-gold-500"
          />
          <input
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            placeholder="Village / locality"
            className="w-full rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none focus:border-gold-500"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none"
            >
              {Object.keys(CATEGORY_DEPARTMENT).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as Complaint["channel"])}
              className="rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none"
            >
              {(["WhatsApp", "Call", "Meeting", "Letter"] as const).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as Urgency)}
              className="rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none"
            >
              {(["critical", "high", "medium", "low"] as const).map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
            <input
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              placeholder="Language"
              className="rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none focus:border-gold-500"
            />
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What's the complaint?"
            rows={3}
            className="w-full resize-none rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none focus:border-gold-500"
          />
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onCancel} className="rounded-lg px-3.5 py-2 text-[12.5px] text-base-400 hover:text-base-200">
            Cancel
          </button>
          <button
            onClick={() => text.trim() && onSubmit({ citizen, village, category, channel, urgency, text, language })}
            className="rounded-lg bg-gold-500 px-4 py-2 text-[12.5px] font-medium text-base-950 hover:bg-gold-400"
          >
            Log complaint
          </button>
        </div>
      </div>
    </div>
  );
}

function ackMessage(c: Complaint) {
  const templates: Record<string, string> = {
    Telugu: `నమస్కారం ${c.citizen} గారు. మీ ఫిర్యాదు అందింది, ${c.department} కు పంపించాము. 7 రోజుల్లో అప్‌డేట్ ఇస్తాము. — ఎమ్మెల్యే కార్యాలయం`,
    Hindi: `नमस्ते ${c.citizen} जी। आपकी शिकायत मिल गई है और ${c.department} को भेज दी गई है। 7 दिनों में अपडेट मिलेगा। — विधायक कार्यालय`,
  };
  return templates[c.language] ?? `Received, ${c.citizen}. Your complaint has been forwarded to ${c.department}. You'll get an update within 7 days. — MLA's Office`;
}
