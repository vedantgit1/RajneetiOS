import { useEffect, useState } from "react";
import { Sparkles, ArrowRight } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  onNavigate: (to: string) => void;
}

const suggestions = [
  { q: "Prepare a speech on farmer insurance for tomorrow's public meeting", to: "/app/oracle" },
  { q: "Summarize every government order related to MSMEs this year", to: "/app/oracle" },
  { q: "What did I say about education in the last three years?", to: "/app/oracle" },
  { q: "Which villages have the highest attention score right now?", to: "/app/constituency-map" },
  { q: "Show me stuck promises overdue by more than a week", to: "/app/ledger" },
];

export default function CommandPalette({ open, onClose, onNavigate }: Props) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-[14vh] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass w-full max-w-xl rounded-2xl p-1.5 shadow-2xl fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 rounded-xl bg-base-900/80 px-4 py-3">
          <Sparkles size={16} className="text-gold-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask the Oracle anything — speeches, records, complaints, promises…"
            className="flex-1 bg-transparent text-[13.5px] text-base-100 placeholder:text-base-500 outline-none"
            onKeyDown={(e) => {
              if (e.key === "Enter") onNavigate("/oracle");
            }}
          />
          <kbd className="rounded border border-base-600 px-1.5 py-0.5 text-[10px] text-base-400">esc</kbd>
        </div>
        <div className="mt-1 max-h-80 overflow-y-auto px-1.5 pb-1.5">
          <div className="px-2.5 py-1.5 text-[10.5px] uppercase tracking-wide text-base-500">
            Suggested
          </div>
          {suggestions
            .filter((s) => s.q.toLowerCase().includes(query.toLowerCase()))
            .map((s) => (
              <button
                key={s.q}
                onClick={() => onNavigate(s.to)}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[13px] text-base-300 transition hover:bg-base-800"
              >
                <span className="flex-1">{s.q}</span>
                <ArrowRight size={13} className="text-base-500" />
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
