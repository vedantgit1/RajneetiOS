import { useNavigate } from "react-router-dom";
import { useProfile } from "../context/ProfileContext";
import {
  Sparkles,
  MessagesSquare,
  Newspaper,
  Map as MapIcon,
  ListChecks,
  Users,
  ArrowRight,
} from "lucide-react";

const modules = [
  { icon: MessagesSquare, title: "Citizen Desk", desc: "Every WhatsApp, call and letter — triaged and routed automatically." },
  { icon: Newspaper, title: "War Desk", desc: "Opposition narratives caught while they're still a spark." },
  { icon: MapIcon, title: "Constituency Map", desc: "Every ward's attention deficit, visualized and prioritized." },
  { icon: ListChecks, title: "Promise Ledger", desc: "Every commitment tracked until it's delivered." },
  { icon: Sparkles, title: "The Oracle", desc: "Ask anything. Get speeches and research grounded in your own record." },
  { icon: Users, title: "Relationships", desc: "Journalists, officers, leaders — organized without a single form." },
];

export default function Homepage() {
  const { isComplete } = useProfile();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-base-950 text-base-100">
      <div className="mx-auto max-w-5xl px-8 py-16">
        <div className="mb-2 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 text-[15px] font-bold text-base-950">
            R
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-base-50">Rajniti OS</span>
        </div>

        <div className="mt-20 max-w-2xl">
          <div className="mb-4 flex items-center gap-2 text-[12.5px] font-medium text-gold-400">
            <Sparkles size={13} />
            THE AI OPERATING SYSTEM FOR PUBLIC LEADERSHIP
          </div>
          <h1 className="text-[42px] font-semibold leading-[1.1] tracking-tight text-base-50">
            The digital brain of your office.
          </h1>
          <p className="mt-5 text-[16px] leading-relaxed text-base-400">
            Every complaint, promise, speech, and relationship — remembered, organized, and acted on
            automatically. Built for MPs, MLAs, corporators, and the offices that serve millions of
            citizens with the staff of a startup.
          </p>

          <div className="mt-8 flex items-center gap-3">
            <button
              onClick={() => navigate(isComplete ? "/app" : "/onboarding")}
              className="flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-3 text-[14px] font-medium text-base-950 transition hover:bg-gold-400"
            >
              {isComplete ? "Enter your office" : "Set up your office"}
              <ArrowRight size={15} />
            </button>
            {isComplete && (
              <button
                onClick={() => navigate("/onboarding")}
                className="rounded-xl border border-base-700 px-5 py-3 text-[14px] text-base-300 transition hover:bg-base-900"
              >
                Edit office profile
              </button>
            )}
          </div>
          <p className="mt-3 text-[11.5px] text-base-500">
            No account needed yet — your office profile is saved in this browser. Login and multi-device
            sync are coming next.
          </p>
        </div>

        <div className="mt-24 grid grid-cols-3 gap-4">
          {modules.map((m) => (
            <div key={m.title} className="rounded-2xl border border-base-700/60 bg-base-900/40 p-5">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-base-850 text-gold-400">
                <m.icon size={17} />
              </div>
              <div className="text-[14px] font-medium text-base-50">{m.title}</div>
              <div className="mt-1 text-[12.5px] leading-relaxed text-base-400">{m.desc}</div>
            </div>
          ))}
        </div>

        <div className="mt-20 border-t border-base-800 pt-8 text-center text-[11.5px] text-base-500">
          Built to make you feel ten times smarter — not to add another dashboard to check.
        </div>
      </div>
    </div>
  );
}
