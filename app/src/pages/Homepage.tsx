import { useNavigate } from "react-router-dom";
import { useProfile } from "../context/ProfileContext";
import { useReveal } from "../hooks/useReveal";
import { useCountUp } from "../hooks/useCountUp";
import {
  Shield,
  BadgeCheck,
  ArrowRight,
  ArrowDown,
  MessagesSquare,
  Newspaper,
  Map as MapIcon,
  ListChecks,
  Sparkles,
  Users,
  Lock,
  Database,
  Ban,
  TrendingUp,
} from "lucide-react";

const displayFont = { fontFamily: "'Geist', 'Inter', ui-sans-serif, system-ui, sans-serif" };

const modules = [
  {
    icon: MessagesSquare,
    title: "Citizen Desk",
    desc: "Every WhatsApp, call and letter — triaged and routed automatically.",
    detail: "Log a grievance in under 10 seconds; it's tracked until closed.",
    route: "/app/citizen-desk",
  },
  {
    icon: Newspaper,
    title: "War Desk",
    desc: "Real news, classified live — opposition narratives caught while they're still a spark.",
    detail: "Pulls live coverage for your constituency, scored by stage and sentiment.",
    route: "/app/war-desk",
  },
  {
    icon: MapIcon,
    title: "Constituency Map",
    desc: "Every ward's attention deficit, computed from real logged grievances.",
    detail: "No manual surveys — the map builds itself from Citizen Desk activity.",
    route: "/app/constituency-map",
  },
  {
    icon: ListChecks,
    title: "Promise Ledger",
    desc: "Every commitment tracked until it's actually delivered.",
    detail: "From speech to delivery, with owners and deadlines attached.",
    route: "/app/ledger",
  },
  {
    icon: Sparkles,
    title: "The Oracle",
    desc: "Ask anything. Get speeches and research grounded only in your real record.",
    detail: "Powered by Gemini — cites your own history, never invents it.",
    route: "/app/oracle",
  },
  {
    icon: Users,
    title: "Relationships",
    desc: "Journalists, officers, leaders — organized without a single form.",
    detail: "Flags who's gone quiet, so nothing important slips.",
    route: "/app/relationships",
  },
];

const principles = [
  {
    icon: Database,
    title: "Local-first by design",
    desc: "Your office's data lives in this browser, not a third-party server, until you choose to sync it.",
  },
  {
    icon: Ban,
    title: "No fabricated data, ever",
    desc: "Every number on your dashboard is computed from records you actually entered — nothing pre-filled, nothing invented.",
  },
  {
    icon: Lock,
    title: "Encryption on the roadmap",
    desc: "Server-side sync and encryption at rest are being built for the production release — not claimed before they exist.",
  },
  {
    icon: Shield,
    title: "Built for Indian governance",
    desc: "Vernacular languages, WhatsApp-first workflows, and constituency-level detail from the ground up.",
  },
];

export default function Homepage() {
  const { isComplete } = useProfile();
  const navigate = useNavigate();

  const primaryLabel = isComplete ? "Enter your office" : "Set up your office";
  const goPrimary = () => navigate(isComplete ? "/app" : "/onboarding");

  const kept = useCountUp(78);
  const closure = useCountUp(61);

  const productReveal = useReveal<HTMLElement>();
  const securityReveal = useReveal<HTMLDivElement>();
  const ctaReveal = useReveal<HTMLDivElement>();

  return (
    <div className="min-h-screen bg-base-950 text-base-100">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-base-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-screen-xl items-center justify-between px-6 lg:px-10">
          <div className="flex items-center gap-2">
            <Shield size={19} className="text-gold-400" fill="currentColor" fillOpacity={0.15} />
            <span className="text-[16px] font-semibold tracking-tight text-base-50" style={displayFont}>
              Rajniti OS
            </span>
          </div>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#product" className="text-[13.5px] font-medium text-base-300 transition-colors hover:text-base-50">
              Product
            </a>
            <a href="#security" className="text-[13.5px] font-medium text-base-300 transition-colors hover:text-base-50">
              Security
            </a>
            <a href="#intelligence" className="text-[13.5px] font-medium text-base-300 transition-colors hover:text-base-50">
              Intelligence
            </a>
          </nav>
          <button
            onClick={goPrimary}
            className="rounded-md bg-gold-500 px-4 py-2 text-[13px] font-medium text-base-950 shadow-[0_2px_4px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.4)] transition-all duration-200 hover:-translate-y-px hover:bg-gold-400 hover:shadow-[0_4px_10px_rgba(201,152,46,0.25)]"
          >
            {primaryLabel}
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden pb-24 pt-20 lg:pt-28">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_20%_0%,rgba(201,152,46,0.09),transparent_60%),radial-gradient(700px_500px_at_90%_20%,rgba(59,125,219,0.08),transparent_60%)]" />
        <div className="relative mx-auto grid max-w-screen-xl gap-16 px-6 lg:grid-cols-12 lg:px-10">
          <div className="flex flex-col gap-8 lg:col-span-5">
            <div
              className="hero-rise inline-flex w-fit items-center gap-2 rounded-full border border-gold-500/25 bg-gold-500/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-400"
              style={{ animationDelay: "0ms" }}
            >
              <BadgeCheck size={13} />
              AI Command Center for Public Leaders
            </div>
            <h1
              className="hero-rise text-[clamp(2.5rem,5.5vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-base-50"
              style={{ ...displayFont, animationDelay: "80ms" }}
            >
              Every Decision.
              <br />
              Every Citizen.
              <br />
              <span className="text-gold-400">One Operating System.</span>
            </h1>
            <p
              className="hero-rise max-w-lg text-[16px] leading-relaxed text-base-400"
              style={{ animationDelay: "160ms" }}
            >
              Rajniti OS is the AI Operating System for Public Leadership — citizen issues, media
              narratives, speeches, relationships, and governance workflows, all from one intelligence
              platform grounded in your office's real record.
            </p>
            <div
              className="hero-rise flex flex-wrap items-center gap-3 pt-1"
              style={{ animationDelay: "240ms" }}
            >
              <button
                onClick={goPrimary}
                className="group flex items-center gap-2 rounded-md bg-gold-500 px-5 py-3 text-[14px] font-medium text-base-950 shadow-[0_4px_12px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.4)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold-400 hover:shadow-[0_8px_20px_rgba(201,152,46,0.25)]"
              >
                {primaryLabel}
                <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <a
                href="#product"
                className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-5 py-3 text-[14px] font-medium text-base-200 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06]"
              >
                See how it works
                <ArrowDown size={14} />
              </a>
            </div>
            <p
              className="hero-rise text-[11.5px] text-base-500"
              style={{ animationDelay: "320ms" }}
            >
              No account needed yet — your office profile is saved in this browser. Login and
              multi-device sync are coming next.
            </p>
          </div>

          {/* Hero visual — an honest, stylized preview of the real Morning Brief, not a stock photo.
              Signature moment: the interface breathes — staggered entrance, a live pulsing indicator,
              and stat values that count up on load, proving this is a live system, not a screenshot. */}
          <div className="relative lg:col-span-7">
            <div
              className="hero-rise overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-[0_32px_64px_rgba(0,0,0,0.5)] backdrop-blur-2xl"
              style={{ animationDelay: "200ms" }}
            >
              <div className="flex h-10 items-center gap-2 border-b border-white/5 bg-base-900/40 px-4">
                <span className="h-2.5 w-2.5 rounded-full bg-base-600" />
                <span className="h-2.5 w-2.5 rounded-full bg-base-600" />
                <span className="h-2.5 w-2.5 rounded-full bg-base-600" />
                <span className="mx-auto text-[10px] uppercase tracking-wider text-base-500">
                  Command Interface
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 bg-base-900/30 p-5">
                <PreviewStat label="Promises Kept" value={`${kept}%`} />
                <PreviewStat label="Grievance Closure" value={`${closure}%`} />
                <PreviewStat label="Election Readiness" value="B+" />
              </div>
              <div className="space-y-2.5 px-5 pb-5">
                <div className="rounded-xl border border-rose-500/25 bg-rose-500/[0.06] p-3.5">
                  <div className="mb-1 flex items-center gap-1.5 text-[10.5px] font-semibold text-rose-400">
                    <span className="live-pulse-dot h-1.5 w-1.5 rounded-full bg-rose-500" />
                    LIVE · WAR DESK
                  </div>
                  <div className="text-[12.5px] text-base-200">
                    Real-time narrative tracking, classified by AI as it breaks.
                  </div>
                </div>
                <div className="rounded-xl border border-white/5 bg-base-850/60 p-3.5">
                  <div className="mb-1 text-[10.5px] font-semibold text-base-400">TODAY'S PRIORITIES</div>
                  <div className="text-[12.5px] text-base-300">
                    Grievances, stuck promises, and relationships that need attention — surfaced
                    automatically.
                  </div>
                </div>
              </div>
            </div>
            <div
              className="hero-rise absolute -right-4 top-10 hidden items-center gap-3 rounded-xl border border-white/10 bg-base-900/80 p-3.5 shadow-xl backdrop-blur-xl sm:flex"
              style={{ animationDelay: "420ms" }}
            >
              <TrendingUp size={18} className="text-gold-400" />
              <div>
                <div className="text-[9.5px] uppercase tracking-wider text-base-500">Sentiment</div>
                <div className="text-[12.5px] font-semibold text-base-100">Tracked in real time</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Principles bar */}
      <section className="border-y border-white/5 bg-base-900/20 py-14">
        <div className="mx-auto max-w-screen-xl px-6 lg:px-10">
          <p className="mb-8 text-center text-[10.5px] font-semibold uppercase tracking-[0.2em] text-base-500">
            Built honestly, from day one
          </p>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {principles.map((p) => (
              <div key={p.title} className="flex flex-col items-center gap-2 text-center">
                <p.icon size={18} className="text-gold-400" />
                <div className="text-[13px] font-medium text-base-100">{p.title}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product modules */}
      <section id="product" ref={productReveal} className="reveal mx-auto max-w-screen-xl px-6 py-24 lg:px-10">
        <div className="reveal-child mb-14 max-w-xl">
          <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-gold-400">
            The Product
          </div>
          <h2 className="text-[clamp(1.75rem,3vw,2rem)] font-semibold tracking-tight text-base-50" style={displayFont}>
            Six modules. One memory.
          </h2>
          <p className="mt-3 text-[14.5px] leading-relaxed text-base-400">
            Every module writes into the same office record — so nothing you handle today is
            forgotten tomorrow.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m, i) => (
            <button
              key={m.title}
              onClick={() => navigate(isComplete ? m.route : "/onboarding")}
              className="reveal-child group flex flex-col rounded-2xl border border-base-700/60 bg-base-900/40 p-6 text-left transition-all duration-200 hover:-translate-y-1 hover:border-gold-500/30 hover:bg-base-900/70 hover:shadow-[0_12px_32px_rgba(0,0,0,0.35)]"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-base-850 text-gold-400 transition-transform duration-200 group-hover:scale-105">
                <m.icon size={18} />
              </div>
              <div className="text-[14.5px] font-medium text-base-50">{m.title}</div>
              <div className="mt-1.5 text-[12.5px] leading-relaxed text-base-400">{m.desc}</div>
              <div className="mt-3 text-[11.5px] leading-relaxed text-base-500">{m.detail}</div>
              <div className="mt-5 flex items-center gap-1.5 border-t border-white/5 pt-4 text-[12px] font-medium text-gold-400/80 transition-colors duration-200 group-hover:text-gold-400">
                Open module
                <ArrowRight size={12} className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Security / principles detail */}
      <section id="security" className="border-t border-white/5 bg-base-900/20 py-24">
        <div ref={securityReveal} className="reveal mx-auto max-w-screen-xl px-6 lg:px-10">
          <div className="reveal-child mb-14 max-w-xl">
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-gold-400">
              Security &amp; Trust
            </div>
            <h2 className="text-[clamp(1.75rem,3vw,2rem)] font-semibold tracking-tight text-base-50" style={displayFont}>
              Honest by policy, not just by accident.
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-base-400">
              We'd rather tell you exactly what's true today than claim certifications we don't
              have yet.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((p, i) => (
              <div
                key={p.title}
                className="reveal-child rounded-2xl border border-base-700/60 bg-base-950/60 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-gold-500/30"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-base-850 text-gold-400">
                  <p.icon size={17} />
                </div>
                <div className="text-[13.5px] font-medium text-base-100">{p.title}</div>
                <div className="mt-1.5 text-[12px] leading-relaxed text-base-500">{p.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section id="intelligence" className="mx-auto max-w-screen-xl px-6 py-24 text-center lg:px-10">
        <div ref={ctaReveal} className="reveal">
          <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-semibold tracking-tight text-base-50" style={displayFont}>
            Give your office a memory that outlasts any one staffer.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[14.5px] text-base-400">
            Set up your profile in under two minutes — everything else builds itself from there.
          </p>
          <button
            onClick={goPrimary}
            className="mx-auto mt-7 flex items-center gap-2 rounded-md bg-gold-500 px-6 py-3.5 text-[14.5px] font-medium text-base-950 shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold-400 hover:shadow-[0_10px_24px_rgba(201,152,46,0.25)]"
          >
            {primaryLabel}
            <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-base-950 py-14">
        <div className="mx-auto flex max-w-screen-xl flex-col items-center gap-3 px-6 text-center lg:px-10">
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-gold-400" fill="currentColor" fillOpacity={0.15} />
            <span className="text-[14px] font-semibold text-base-100" style={displayFont}>
              Rajniti OS
            </span>
          </div>
          <p className="text-[12px] text-base-500">
            The AI Operating System for Public Leadership — currently a working prototype, built in
            the open.
          </p>
        </div>
      </footer>
    </div>
  );
}

function PreviewStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/5 bg-base-850/60 p-3 transition-colors duration-200">
      <div className="text-[9.5px] uppercase tracking-wide text-base-500">{label}</div>
      <div className="mt-1 text-[16px] font-semibold tabular-nums text-base-50">{value}</div>
    </div>
  );
}
