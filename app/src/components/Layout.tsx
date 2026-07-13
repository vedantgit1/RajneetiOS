import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Sunrise,
  MessagesSquare,
  Newspaper,
  Map as MapIcon,
  ListChecks,
  Sparkles,
  Users,
  Search,
  Command,
  Settings,
  Radio,
  Archive,
  Vote,
  Users2,
} from "lucide-react";
import { useEffect, useState } from "react";
import CommandPalette from "./CommandPalette";
import { useProfile } from "../context/ProfileContext";

const nav = [
  { to: "/app", label: "Morning Brief", icon: Sunrise, end: true },
  { to: "/app/war-desk", label: "War Desk", icon: Newspaper, badge: "1", badgeTone: "danger" },
  { to: "/app/citizen-desk", label: "Citizen Desk", icon: MessagesSquare, badge: "6" },
  { to: "/app/constituency-map", label: "Constituency Map", icon: MapIcon },
  { to: "/app/ledger", label: "Promise Ledger", icon: ListChecks, badge: "2", badgeTone: "amber" },
  { to: "/app/oracle", label: "Oracle & Speeches", icon: Sparkles },
  { to: "/app/relationships", label: "Relationships", icon: Users },
  { to: "/app/media-monitor", label: "Media Monitor", icon: Radio },
  { to: "/app/document-vault", label: "Document Vault", icon: Archive },
  { to: "/app/election-mode", label: "Election Mode", icon: Vote },
  { to: "/app/volunteer-os", label: "Volunteer OS", icon: Users2 },
  { to: "/app/profile", label: "Settings", icon: Settings },
];

export default function Layout() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const navigate = useNavigate();
  const { profile } = useProfile();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-base-950 text-base-100">
      <aside className="flex w-64 shrink-0 flex-col border-r border-base-700/60 bg-base-900/60 px-4 py-5">
        <div className="mb-8 flex items-center gap-2.5 px-2">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-[13px] font-bold text-base-950 ring-2 ring-gold-400/30">
            <span className="absolute inset-[3px] rounded-full border border-base-950/15" />
            R
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold tracking-tight text-base-50">Rajniti OS</div>
            <div className="truncate text-[10.5px] text-base-400">
              {profile ? `Office of ${profile.honorific} ${profile.fullName}`.trim() : "Office of —"}
            </div>
          </div>
        </div>

        <button
          onClick={() => setPaletteOpen(true)}
          className="mb-6 flex items-center gap-2 rounded-lg border border-base-700 bg-base-850 px-3 py-2 text-[12.5px] text-base-400 transition hover:border-base-600 hover:text-base-200"
        >
          <Search size={14} />
          <span className="flex-1 text-left">Ask the Oracle…</span>
          <span className="flex items-center gap-0.5 rounded border border-base-600 px-1.5 py-0.5 text-[10px] text-base-400">
            <Command size={9} />K
          </span>
        </button>

        <nav className="flex flex-1 flex-col gap-0.5">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `group flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition ${
                  isActive
                    ? "bg-base-800 text-base-50"
                    : "text-base-400 hover:bg-base-850 hover:text-base-200"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon size={16} className={isActive ? "text-gold-400" : ""} />
                  <span className="flex-1">{item.label}</span>
                  {item.badge && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                        item.badgeTone === "danger"
                          ? "bg-rose-500/20 text-rose-400"
                          : item.badgeTone === "amber"
                          ? "bg-gold-500/20 text-gold-400"
                          : "bg-base-700 text-base-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={() => navigate("/app/profile")}
          className="mt-4 flex items-center gap-2.5 rounded-lg border border-base-700/70 bg-base-850 p-3 text-left transition hover:border-base-600"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-base-700 text-[11px] font-semibold text-base-200">
            {profile?.fullName ? profile.fullName.trim().charAt(0).toUpperCase() : "?"}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11.5px] font-medium text-base-200">
              {profile ? profile.position : "Office profile"}
            </div>
            <div className="truncate text-[10.5px] text-base-500">
              {profile?.constituency || "Set up your details"}
            </div>
          </div>
          <Settings size={13} className="shrink-0 text-base-500" />
        </button>

        <div className="mt-3 rounded-lg border border-base-700/70 bg-base-850 p-3">
          <div className="flex items-center gap-2 text-[11.5px] font-medium text-base-200">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
            Graph synced 2 min ago
          </div>
          <div className="mt-1 text-[10.5px] text-base-500">
            4,812 records · 6 yrs of institutional memory
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={(to) => {
          navigate(to);
          setPaletteOpen(false);
        }}
      />
    </div>
  );
}
