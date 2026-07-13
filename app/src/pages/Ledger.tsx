import { useState } from "react";
import { type Promise as PromiseItem } from "../data/mockData";
import { useProfile } from "../context/ProfileContext";
import { useLocalCollection } from "../hooks/useLocalCollection";
import { ListChecks, Mic, Mail, MessageCircle, FileText, AlertOctagon, CheckCircle2, Plus, X } from "lucide-react";

const sourceIcon = {
  Speech: Mic,
  Meeting: FileText,
  WhatsApp: MessageCircle,
  Letter: Mail,
};

const columns: { key: PromiseItem["status"]; label: string; tone: string }[] = [
  { key: "stuck", label: "Stuck", tone: "text-rose-400" },
  { key: "pending", label: "Pending", tone: "text-base-300" },
  { key: "in_progress", label: "In progress", tone: "text-azure-400" },
  { key: "done", label: "Done", tone: "text-teal-400" },
];

function newId() {
  return `P-${Date.now().toString(36).toUpperCase()}`;
}

export default function Ledger() {
  const { profile } = useProfile();
  const { items: promises, setItems: setPromises } = useLocalCollection<PromiseItem>(
    "rajniti_promises_v2",
    []
  );
  const [showForm, setShowForm] = useState(false);
  const keptRatio = promises.length
    ? Math.round((promises.filter((p) => p.status === "done").length / promises.length) * 100)
    : null;

  const escalate = (id: string) => {
    setPromises((items) =>
      items.map((p) => (p.id === id ? { ...p, status: "in_progress", daysOverdue: undefined } : p))
    );
  };

  const markDone = (id: string) => {
    setPromises((items) => items.map((p) => (p.id === id ? { ...p, status: "done" } : p)));
  };

  const addPromise = (draft: {
    title: string;
    madeTo: string;
    madeAt: string;
    source: PromiseItem["source"];
    department: string;
    owner: string;
    deadline: string;
  }) => {
    const promise: PromiseItem = {
      id: newId(),
      title: draft.title,
      madeTo: draft.madeTo || "—",
      madeAt: draft.madeAt || profile?.constituency || "—",
      source: draft.source,
      department: draft.department || "General Administration",
      owner: draft.owner || "Office staff",
      deadline: draft.deadline || "—",
      status: "pending",
    };
    setPromises((items) => [promise, ...items]);
    setShowForm(false);
  };

  return (
    <div className="px-10 py-10">
      <div className="mb-1 flex items-center gap-2 text-[12.5px] font-medium text-gold-400">
        <ListChecks size={13} />
        ACTION TRACKER · THE PROMISE LEDGER
      </div>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-base-50">
            Every promise, every follow-up, every department.
          </h1>
          {profile?.constituency && (
            <p className="mt-1 text-[12.5px] text-base-500">{profile.constituency}</p>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-[11px] text-base-500">Promises kept ratio</div>
            <div className="text-[22px] font-semibold text-base-50">
              {keptRatio === null ? "—" : `${keptRatio}%`}
            </div>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 rounded-lg bg-gold-500 px-3.5 py-2 text-[12.5px] font-medium text-base-950 hover:bg-gold-400"
          >
            <Plus size={14} /> Track promise
          </button>
        </div>
      </div>

      {promises.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-base-700/60 bg-base-900/30 px-6 py-16 text-center">
          <ListChecks size={26} className="mb-3 text-base-600" />
          <div className="text-[13px] font-medium text-base-300">No promises tracked yet</div>
          <p className="mt-1 text-[12px] text-base-500">
            Log a real commitment you've made — from a speech, a meeting, or a WhatsApp reply.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-4">
          {columns.map((col) => {
            const items = promises.filter((p) => p.status === col.key);
            return (
              <div key={col.key}>
                <div className={`mb-3 flex items-center gap-1.5 text-[12px] font-medium ${col.tone}`}>
                  {col.label}
                  <span className="rounded-full bg-base-800 px-1.5 py-0.5 text-[10px] text-base-400">
                    {items.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {items.map((p) => (
                    <PromiseCard key={p.id} p={p} onEscalate={escalate} onMarkDone={markDone} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && <PromiseForm onCancel={() => setShowForm(false)} onSubmit={addPromise} />}
    </div>
  );
}

function PromiseCard({
  p,
  onEscalate,
  onMarkDone,
}: {
  p: PromiseItem;
  onEscalate: (id: string) => void;
  onMarkDone: (id: string) => void;
}) {
  const Icon = sourceIcon[p.source];
  return (
    <div
      className={`rounded-xl border bg-base-900/60 p-3.5 ${
        p.status === "stuck" ? "border-rose-500/30" : "border-base-700/60"
      }`}
    >
      <div className="mb-1.5 flex items-center gap-1.5 text-[10.5px] text-base-500">
        <Icon size={11} />
        {p.source} · {p.madeAt}
      </div>
      <div className="text-[13px] font-medium leading-snug text-base-100">{p.title}</div>
      <div className="mt-1.5 text-[11px] text-base-400">To: {p.madeTo}</div>
      <div className="mt-2 flex items-center justify-between">
        <span className="rounded-full bg-base-800 px-2 py-0.5 text-[10.5px] text-base-300">{p.department}</span>
        {p.status === "stuck" ? (
          <span className="flex items-center gap-1 text-[10.5px] font-medium text-rose-400">
            <AlertOctagon size={11} /> {p.daysOverdue}d overdue
          </span>
        ) : (
          <span className="text-[10.5px] text-base-500">by {p.deadline}</span>
        )}
      </div>
      {p.status === "stuck" && (
        <button
          onClick={() => onEscalate(p.id)}
          className="mt-2.5 w-full rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-[11.5px] font-medium text-rose-400 transition hover:bg-rose-500/25"
        >
          Draft escalation to {p.owner}
        </button>
      )}
      {p.status === "in_progress" && (
        <button
          onClick={() => onMarkDone(p.id)}
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-500/10 px-2.5 py-1.5 text-[11.5px] font-medium text-teal-400 transition hover:bg-teal-500/20"
        >
          <CheckCircle2 size={12} /> Mark delivered
        </button>
      )}
    </div>
  );
}

function PromiseForm({
  onCancel,
  onSubmit,
}: {
  onCancel: () => void;
  onSubmit: (draft: {
    title: string;
    madeTo: string;
    madeAt: string;
    source: PromiseItem["source"];
    department: string;
    owner: string;
    deadline: string;
  }) => void;
}) {
  const [title, setTitle] = useState("");
  const [madeTo, setMadeTo] = useState("");
  const [madeAt, setMadeAt] = useState("");
  const [source, setSource] = useState<PromiseItem["source"]>("Meeting");
  const [department, setDepartment] = useState("");
  const [owner, setOwner] = useState("");
  const [deadline, setDeadline] = useState("");

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 px-6">
      <div className="w-full max-w-md rounded-2xl border border-base-700 bg-base-900 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[15px] font-semibold text-base-50">Track a promise</h3>
          <button onClick={onCancel} className="text-base-500 hover:text-base-300">
            <X size={16} />
          </button>
        </div>
        <div className="space-y-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What did you promise?"
            className="w-full rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none focus:border-gold-500"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              value={madeTo}
              onChange={(e) => setMadeTo(e.target.value)}
              placeholder="Made to (whom)"
              className="rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none focus:border-gold-500"
            />
            <input
              value={madeAt}
              onChange={(e) => setMadeAt(e.target.value)}
              placeholder="Where"
              className="rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none focus:border-gold-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as PromiseItem["source"])}
              className="rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none"
            >
              {(["Speech", "Meeting", "WhatsApp", "Letter"] as const).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Department"
              className="rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none focus:border-gold-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Owner (official)"
              className="rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none focus:border-gold-500"
            />
            <input
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="Deadline (YYYY-MM-DD)"
              className="rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[13px] text-base-100 outline-none focus:border-gold-500"
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onCancel} className="rounded-lg px-3.5 py-2 text-[12.5px] text-base-400 hover:text-base-200">
            Cancel
          </button>
          <button
            onClick={() => title.trim() && onSubmit({ title, madeTo, madeAt, source, department, owner, deadline })}
            className="rounded-lg bg-gold-500 px-4 py-2 text-[12.5px] font-medium text-base-950 hover:bg-gold-400"
          >
            Track promise
          </button>
        </div>
      </div>
    </div>
  );
}
