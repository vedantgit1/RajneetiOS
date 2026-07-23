import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useProfile } from "../context/ProfileContext";
import { GoogleLoginButton } from "../components/GoogleLoginButton";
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
  Database,
  Ban,
  Languages,
  PhoneCall,
  Vote,
  Landmark,
  CheckCircle2,
  Palette,
  X,
  Check,
  Activity,
  Zap,
} from "lucide-react";

const displayFont = { fontFamily: "'Geist', 'Inter', ui-sans-serif, system-ui, sans-serif" };

export type ThemeId =
  | "tiranga-supreme"
  | "tiranga-flow"
  | "dark-gold"
  | "royal-saffron"
  | "bharat-light"
  | "midnight-ashoka"
  | "vedic-emerald"
  | "contrast-cascade"
  | "cyber-rajniti";

interface ColorTheme {
  id: ThemeId;
  name: string;
  badgeText: string;
  category: "Indian Flag" | "Section Mix" | "Dark Theme" | "Light Theme";
  dots: string[]; // Preview color swatches
  
  // Section background styles
  rootBg: string;
  navBg: string;
  heroBg: string;
  principlesBg: string;
  productBg: string;
  securityBg: string;
  ctaBg: string;
  footerBg: string;

  // Text & Border color overrides
  mainText: string;
  subText: string;
  headingGradient: string;
  cardBg: string;
  cardBorder: string;
  primaryBtn: string;
  secondaryBtn: string;
  accentBadge: string;
}

const THEMES: Record<ThemeId, ColorTheme> = {
  "tiranga-supreme": {
    id: "tiranga-supreme",
    name: "🇮🇳 Tiranga Supreme",
    badgeText: "Best World Class Flag Theme",
    category: "Indian Flag",
    dots: ["#FF9933", "#FFFFFF", "#000080", "#138808"],
    rootBg: "bg-[#060a12] text-slate-100",
    navBg: "border-amber-500/20 bg-[#060a12]/85 text-slate-100",
    heroBg: "bg-[radial-gradient(1000px_600px_at_50%_-10%,rgba(255,153,51,0.22),transparent_70%),radial-gradient(800px_500px_at_90%_40%,rgba(19,136,8,0.18),transparent_60%),radial-gradient(600px_400px_at_10%_80%,rgba(0,0,128,0.25),transparent_60%)]",
    principlesBg: "border-y border-amber-500/20 bg-gradient-to-r from-amber-950/40 via-blue-950/40 to-emerald-950/40 text-slate-100",
    productBg: "bg-[#080d1a]",
    securityBg: "border-t border-emerald-500/20 bg-gradient-to-b from-[#060a12] to-[#041d15]",
    ctaBg: "bg-gradient-to-r from-amber-950/70 via-blue-950/80 to-emerald-950/70 border-y border-amber-500/30 text-slate-100",
    footerBg: "bg-[#03060a] border-t border-white/10 text-slate-300",

    mainText: "text-slate-100",
    subText: "text-slate-300",
    headingGradient: "bg-gradient-to-r from-[#FF9933] via-[#FFFFFF] to-[#34d399] bg-clip-text text-transparent drop-shadow-sm",
    cardBg: "bg-slate-900/70 backdrop-blur-md",
    cardBorder: "border-amber-500/30 hover:border-emerald-400/60 hover:shadow-[0_10px_30px_rgba(255,153,51,0.15)]",
    primaryBtn: "bg-gradient-to-r from-[#FF9933] to-[#e67e22] text-slate-950 font-semibold shadow-[0_4px_20px_rgba(255,153,51,0.4)] hover:brightness-110",
    secondaryBtn: "border border-amber-400/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20",
    accentBadge: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  },

  "tiranga-flow": {
    id: "tiranga-flow",
    name: "🇮🇳 Tiranga Section Cascade",
    badgeText: "Top Saffron → Mid Light → Lower Green",
    category: "Section Mix",
    dots: ["#FF9933", "#F8FAFC", "#000080", "#064E3B"],
    rootBg: "bg-[#0a0705] text-slate-100",
    navBg: "border-amber-500/30 bg-[#170e06]/90 text-amber-50",
    heroBg: "bg-gradient-to-b from-[#7c2d12]/90 via-[#451a03]/80 to-[#0f172a] text-slate-50",
    principlesBg: "bg-slate-100 text-slate-900 border-y-4 border-amber-500 shadow-lg",
    productBg: "bg-[#0f172a] text-slate-100 border-b border-blue-900/40",
    securityBg: "bg-gradient-to-b from-[#064e3b] to-[#022c22] text-emerald-50 border-t-2 border-emerald-400/40",
    ctaBg: "bg-gradient-to-r from-[#b45309] via-[#1e3a8a] to-[#047857] text-white border-y border-amber-400/40",
    footerBg: "bg-[#020617] text-slate-300 border-t border-white/10",

    mainText: "text-slate-100",
    subText: "text-slate-300",
    headingGradient: "bg-gradient-to-r from-[#f97316] via-[#fef08a] to-[#10b981] bg-clip-text text-transparent",
    cardBg: "bg-slate-900/80 backdrop-blur-md",
    cardBorder: "border-amber-500/30 hover:border-amber-400 hover:shadow-[0_8px_24px_rgba(249,115,22,0.25)]",
    primaryBtn: "bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold shadow-[0_4px_16px_rgba(245,158,11,0.4)]",
    secondaryBtn: "border border-white/20 bg-white/10 text-white hover:bg-white/20",
    accentBadge: "border-amber-400/40 bg-amber-500/20 text-amber-200",
  },

  "royal-saffron": {
    id: "royal-saffron",
    name: "👑 Royal Saffron & Gold",
    badgeText: "Rich Imperial Saffron Mode",
    category: "Dark Theme",
    dots: ["#D97706", "#F59E0B", "#1C1917"],
    rootBg: "bg-[#0c0a09] text-amber-50",
    navBg: "border-amber-600/30 bg-[#1c1917]/90 text-amber-100",
    heroBg: "bg-[radial-gradient(900px_500px_at_30%_0%,rgba(217,119,6,0.25),transparent_65%),radial-gradient(700px_500px_at_80%_80%,rgba(180,83,9,0.15),transparent_60%)]",
    principlesBg: "border-y border-amber-600/30 bg-amber-950/30 text-amber-100",
    productBg: "bg-[#14100e]",
    securityBg: "border-t border-amber-600/20 bg-[#0c0a09]",
    ctaBg: "bg-gradient-to-r from-amber-950 via-amber-900/80 to-amber-950 border-y border-amber-500/40 text-amber-50",
    footerBg: "bg-[#080605] border-t border-amber-900/30 text-amber-200/80",

    mainText: "text-amber-50",
    subText: "text-amber-200/80",
    headingGradient: "bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 bg-clip-text text-transparent",
    cardBg: "bg-amber-950/40 backdrop-blur-md",
    cardBorder: "border-amber-600/30 hover:border-amber-400 hover:shadow-[0_8px_24px_rgba(217,119,6,0.3)]",
    primaryBtn: "bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 shadow-[0_4px_16px_rgba(217,119,6,0.4)]",
    secondaryBtn: "border border-amber-600/40 bg-amber-950/50 text-amber-200 hover:bg-amber-900/60",
    accentBadge: "border-amber-500/40 bg-amber-500/20 text-amber-300",
  },

  "bharat-light": {
    id: "bharat-light",
    name: "☀️ Bharat Light UI",
    badgeText: "Crisp Clean High Contrast Light Mode",
    category: "Light Theme",
    dots: ["#F8FAFC", "#0F172A", "#D97706", "#059669"],
    rootBg: "bg-[#f8fafc] text-slate-900",
    navBg: "border-slate-200 bg-white/90 text-slate-900 shadow-sm",
    heroBg: "bg-[radial-gradient(900px_500px_at_20%_0%,rgba(217,119,6,0.12),transparent_60%),radial-gradient(700px_500px_at_90%_20%,rgba(16,185,129,0.12),transparent_60%)] bg-slate-50",
    principlesBg: "border-y border-slate-200 bg-slate-100 text-slate-900",
    productBg: "bg-white",
    securityBg: "border-t border-slate-200 bg-slate-50",
    ctaBg: "bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-xl",
    footerBg: "bg-slate-900 text-slate-100 border-t border-slate-800",

    mainText: "text-slate-900",
    subText: "text-slate-600",
    headingGradient: "bg-gradient-to-r from-slate-900 via-amber-700 to-emerald-700 bg-clip-text text-transparent",
    cardBg: "bg-white text-slate-900 shadow-md hover:shadow-xl transition-shadow border border-slate-200",
    cardBorder: "border-slate-200 hover:border-amber-500",
    primaryBtn: "bg-amber-600 text-white font-bold hover:bg-amber-700 shadow-md",
    secondaryBtn: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-100",
    accentBadge: "border-amber-300 bg-amber-50 text-amber-800 font-semibold",
  },

  "midnight-ashoka": {
    id: "midnight-ashoka",
    name: "🌌 Midnight Ashoka Navy",
    badgeText: "Deep Blue Command Center",
    category: "Dark Theme",
    dots: ["#0B132B", "#1C2541", "#3A506B", "#6FFFE9"],
    rootBg: "bg-[#050b14] text-slate-100",
    navBg: "border-blue-500/20 bg-[#0b132b]/90 text-slate-100",
    heroBg: "bg-[radial-gradient(900px_500px_at_50%_0%,rgba(59,130,246,0.2),transparent_65%),radial-gradient(700px_500px_at_90%_50%,rgba(16,185,129,0.15),transparent_60%)]",
    principlesBg: "border-y border-blue-900/40 bg-[#0b132b]/60 text-slate-100",
    productBg: "bg-[#070e1b]",
    securityBg: "border-t border-blue-900/30 bg-[#050b14]",
    ctaBg: "bg-gradient-to-r from-blue-950 via-indigo-950 to-blue-950 border-y border-blue-500/30 text-slate-100",
    footerBg: "bg-[#03060d] border-t border-blue-900/30 text-slate-400",

    mainText: "text-slate-100",
    subText: "text-slate-300",
    headingGradient: "bg-gradient-to-r from-cyan-300 via-blue-300 to-indigo-200 bg-clip-text text-transparent",
    cardBg: "bg-[#0b132b]/70 backdrop-blur-md",
    cardBorder: "border-blue-500/30 hover:border-cyan-400 hover:shadow-[0_8px_24px_rgba(6,182,212,0.25)]",
    primaryBtn: "bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400 shadow-[0_4px_16px_rgba(6,182,212,0.4)]",
    secondaryBtn: "border border-blue-500/40 bg-blue-950/60 text-cyan-200 hover:bg-blue-900/60",
    accentBadge: "border-cyan-500/40 bg-cyan-500/15 text-cyan-300",
  },

  "vedic-emerald": {
    id: "vedic-emerald",
    name: "🌿 Vedic Emerald & Gold",
    badgeText: "Prestige Governance Theme",
    category: "Dark Theme",
    dots: ["#064E3B", "#10B981", "#F59E0B"],
    rootBg: "bg-[#03140e] text-emerald-50",
    navBg: "border-emerald-600/30 bg-[#042017]/90 text-emerald-100",
    heroBg: "bg-[radial-gradient(900px_500px_at_30%_0%,rgba(16,185,129,0.22),transparent_65%),radial-gradient(700px_500px_at_80%_80%,rgba(245,158,11,0.15),transparent_60%)]",
    principlesBg: "border-y border-emerald-600/30 bg-emerald-950/40 text-emerald-100",
    productBg: "bg-[#031b13]",
    securityBg: "border-t border-emerald-600/20 bg-[#03140e]",
    ctaBg: "bg-gradient-to-r from-emerald-950 via-teal-950 to-emerald-950 border-y border-emerald-500/40 text-emerald-50",
    footerBg: "bg-[#020d09] border-t border-emerald-900/30 text-emerald-200/80",

    mainText: "text-emerald-50",
    subText: "text-emerald-200/80",
    headingGradient: "bg-gradient-to-r from-emerald-200 via-teal-300 to-amber-300 bg-clip-text text-transparent",
    cardBg: "bg-emerald-950/40 backdrop-blur-md",
    cardBorder: "border-emerald-600/30 hover:border-emerald-400 hover:shadow-[0_8px_24px_rgba(16,185,129,0.3)]",
    primaryBtn: "bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 shadow-[0_4px_16px_rgba(16,185,129,0.4)]",
    secondaryBtn: "border border-emerald-600/40 bg-emerald-950/50 text-emerald-200 hover:bg-emerald-900/60",
    accentBadge: "border-emerald-500/40 bg-emerald-500/20 text-emerald-300",
  },

  "contrast-cascade": {
    id: "contrast-cascade",
    name: "⚡ Contrast Cascade Mix",
    badgeText: "Dark Hero → Gold Bar → Light Grid → Emerald CTA",
    category: "Section Mix",
    dots: ["#0F172A", "#F59E0B", "#FFFFFF", "#047857"],
    rootBg: "bg-[#0f172a] text-slate-100",
    navBg: "border-slate-700 bg-slate-900/90 text-slate-100",
    heroBg: "bg-[#090d16] text-slate-100",
    principlesBg: "bg-gradient-to-r from-amber-600 to-amber-700 text-slate-950 font-semibold border-y-4 border-amber-300",
    productBg: "bg-[#f8fafc] text-slate-900",
    securityBg: "bg-[#042f2e] text-teal-100 border-t-2 border-teal-400",
    ctaBg: "bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 text-white shadow-2xl",
    footerBg: "bg-[#020617] text-slate-300 border-t border-slate-800",

    mainText: "text-slate-100",
    subText: "text-slate-300",
    headingGradient: "bg-gradient-to-r from-amber-400 via-amber-200 to-emerald-300 bg-clip-text text-transparent",
    cardBg: "bg-white text-slate-900 shadow-lg border border-slate-200",
    cardBorder: "hover:border-amber-500 hover:shadow-2xl transition-all",
    primaryBtn: "bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 shadow-md",
    secondaryBtn: "border border-white/20 bg-white/10 text-white hover:bg-white/20",
    accentBadge: "border-amber-400 bg-amber-500/20 text-amber-300 font-semibold",
  },

  "cyber-rajniti": {
    id: "cyber-rajniti",
    name: "🚀 Cyber Rajniti 2030",
    badgeText: "Neon Cyberpunk Glow Theme",
    category: "Dark Theme",
    dots: ["#FF0055", "#00F0FF", "#FFE600"],
    rootBg: "bg-[#05050a] text-slate-100",
    navBg: "border-cyan-500/40 bg-[#090915]/95 text-slate-100 shadow-[0_4px_20px_rgba(0,240,255,0.15)]",
    heroBg: "bg-[radial-gradient(900px_500px_at_50%_0%,rgba(0,240,255,0.25),transparent_65%),radial-gradient(700px_500px_at_80%_80%,rgba(255,0,85,0.2),transparent_60%)]",
    principlesBg: "border-y border-cyan-500/30 bg-[#0d0d21] text-slate-100",
    productBg: "bg-[#080812]",
    securityBg: "border-t border-pink-500/30 bg-[#05050a]",
    ctaBg: "bg-gradient-to-r from-pink-950 via-purple-950 to-cyan-950 border-y border-cyan-400/40 text-slate-100",
    footerBg: "bg-[#020205] border-t border-cyan-900/40 text-slate-400",

    mainText: "text-slate-100",
    subText: "text-slate-300",
    headingGradient: "bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-300 bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(0,240,255,0.4)]",
    cardBg: "bg-[#0d0d21]/80 backdrop-blur-md",
    cardBorder: "border-cyan-500/30 hover:border-pink-500 hover:shadow-[0_0_20px_rgba(255,0,85,0.35)]",
    primaryBtn: "bg-gradient-to-r from-cyan-400 to-pink-500 text-slate-950 font-black shadow-[0_0_20px_rgba(0,240,255,0.5)] hover:brightness-110",
    secondaryBtn: "border border-cyan-500/50 bg-cyan-950/40 text-cyan-300 hover:bg-cyan-900/60",
    accentBadge: "border-cyan-400/50 bg-cyan-500/20 text-cyan-300 font-mono",
  },

  "dark-gold": {
    id: "dark-gold",
    name: "🌙 Original Dark Gold",
    badgeText: "Classic Sovereign Theme",
    category: "Dark Theme",
    dots: ["#05070B", "#C9982E", "#E0B354"],
    rootBg: "bg-base-950 text-base-100",
    navBg: "border-white/5 bg-base-950/80 text-base-50",
    heroBg: "bg-[radial-gradient(900px_500px_at_20%_0%,rgba(201,152,46,0.09),transparent_60%),radial-gradient(700px_500px_at_90%_20%,rgba(59,125,219,0.08),transparent_60%)]",
    principlesBg: "border-y border-white/5 bg-base-900/20 text-base-100",
    productBg: "bg-base-950",
    securityBg: "border-t border-white/5 bg-base-900/20",
    ctaBg: "bg-base-950 border-t border-white/5 text-base-100",
    footerBg: "bg-base-950 border-t border-white/5 text-base-400",

    mainText: "text-base-100",
    subText: "text-base-400",
    headingGradient: "bg-gradient-to-r from-gold-300 via-gold-400 to-amber-500 bg-clip-text text-transparent",
    cardBg: "bg-base-900/40",
    cardBorder: "border-base-700/60 hover:border-gold-500/40 hover:bg-base-900/70 hover:shadow-[0_12px_32px_rgba(0,0,0,0.4)]",
    primaryBtn: "bg-gold-500 text-base-950 font-medium hover:bg-gold-400 shadow-[0_4px_14px_rgba(201,152,46,0.25)]",
    secondaryBtn: "border border-white/10 bg-white/[0.03] text-base-200 hover:bg-white/[0.06]",
    accentBadge: "border-gold-500/30 bg-gold-500/10 text-gold-400",
  },
};

const modules = [
  {
    icon: MessagesSquare,
    title: "Citizen Desk (जनसुनवाई)",
    badge: "WhatsApp-First",
    desc: "Every WhatsApp message, phone call, Jan Sunwai letter & Lok Adalat petition — triaged and routed automatically.",
    detail: "Log a citizen grievance in under 10 seconds; tracked by ward until closure.",
    route: "/app/citizen-desk",
  },
  {
    icon: Newspaper,
    title: "War Desk (मीडिया मॉनिटर)",
    badge: "Real-time AI",
    desc: "Real Indian news & social media coverage — catch opposition narratives while they're still a spark.",
    detail: "Pulls live coverage from Dainik Jagran, NDTV, X/Twitter & regional media for your constituency.",
    route: "/app/war-desk",
  },
  {
    icon: MapIcon,
    title: "Constituency Map (क्षेत्र का नक्शा)",
    badge: "Ward & Booth Level",
    desc: "Every ward and gram panchayat's attention deficit, computed from real logged grievances.",
    detail: "No expensive manual surveys — the map builds itself dynamically from Jan Sunwai activity.",
    route: "/app/constituency-map",
  },
  {
    icon: ListChecks,
    title: "Promise Ledger (संकल्प पत्र)",
    badge: "MPLAD / MLA Funds",
    desc: "Every election commitment, manifesto item, and development project tracked until delivered.",
    detail: "From rally speech to ground delivery, with nodal officers, timelines, and fund allocations.",
    route: "/app/ledger",
  },
  {
    icon: Sparkles,
    title: "The Oracle (भाषण एवं शोध)",
    badge: "Multilingual AI",
    desc: "Ask anything in Hindi or English. Draft speeches, press releases & Vidhan Sabha / Parliament questions.",
    detail: "Powered by Gemini — cites your office's real historical records, never invents facts.",
    route: "/app/oracle",
  },
  {
    icon: Users,
    title: "Relationships (जनसंपर्क)",
    badge: "Karyakarta & Officers",
    desc: "Journalists, IAS/IPS officers, booth presidents, and community leaders — organized effortlessly.",
    detail: "Flags key contacts who haven't been engaged recently so no relationship slips.",
    route: "/app/relationships",
  },
];

const principles = [
  {
    icon: Languages,
    title: "Multilingual & Vernacular First",
    desc: "Native support for Hindi, Marathi, Tamil, Telugu, Bengali, Gujarati, Kannada, Punjabi, Malayalam & English.",
  },
  {
    icon: PhoneCall,
    title: "WhatsApp & Jan Sunwai Native",
    desc: "Designed around real Indian constituent interaction channels — direct helpline inputs, SMS, and office visitor registers.",
  },
  {
    icon: Database,
    title: "Local-first & Browser Saved",
    desc: "Your office's constituency records live in your browser for privacy, not on untrusted third-party cloud servers.",
  },
  {
    icon: Ban,
    title: "Zero Fabricated Data",
    desc: "Every stat on your dashboard is strictly computed from records your office actually logged — 100% authentic ground reality.",
  },
];

const indianRoles = [
  "Lok Sabha MPs",
  "Vidhan Sabha MLAs",
  "Municipal Corporators",
  "Zilla Parishad Chiefs",
  "Party Office-Bearers",
  "District Collectors",
];

const ROTATING_TARGETS = [
  "Constituent.",
  "Ward & Booth.",
  "Gram Panchayat.",
  "District Priority.",
  "Jan Sunwai Issue."
];

const LIVE_ALERTS = [
  { title: '"Water pipeline delay in Ward 14 & 18"', source: "X/Twitter & Regional Media", sentiment: "Negative", time: "2 mins ago" },
  { title: '"New PWD Road Construction sanction approved"', source: "Dainik Jagran & Government Gazette", sentiment: "Positive", time: "14 mins ago" },
  { title: '"Gram Panchayat Drinking Water Scheme Inspection"', source: "Constituent Helpline WhatsApp", sentiment: "Neutral", time: "28 mins ago" },
];

export default function Homepage() {
  const { isComplete } = useProfile();
  const navigate = useNavigate();

  // Active theme state
  const [themeId, setThemeId] = useState<ThemeId>("tiranga-supreme");
  const [isSwitcherOpen, setIsSwitcherOpen] = useState<boolean>(false);

  // Rotating target text state
  const [targetIndex, setTargetIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setTargetIndex((prev) => (prev + 1) % ROTATING_TARGETS.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  // Live Alert ticker state
  const [alertIdx, setAlertIdx] = useState(0);
  useEffect(() => {
    const alertInterval = setInterval(() => {
      setAlertIdx((prev) => (prev + 1) % LIVE_ALERTS.length);
    }, 4200);
    return () => clearInterval(alertInterval);
  }, []);

  // 3D Tilt State for Hero Mockup
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setTilt({
      rotateX: -y / 18, // 3D Pitch
      rotateY: x / 18,  // 3D Roll
    });
  };
  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  const activeTheme = THEMES[themeId];
  const primaryLabel = isComplete ? "Enter your office" : "Set up your office";
  const goPrimary = () => navigate(isComplete ? "/app" : "/onboarding");

  const kept = useCountUp(78);
  const closure = useCountUp(61);

  return (
    <div className={`min-h-screen transition-colors duration-500 ${activeTheme.rootBg}`}>
      {/* Top Tricolor Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#FF9933] via-white to-[#138808] shadow-md" />

      {/* Non-Intrusive Floating Theme Switcher */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
        {isSwitcherOpen ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="w-72 sm:w-80 rounded-2xl border border-amber-500/30 bg-slate-950/95 p-3.5 text-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-2xl max-h-[75vh] overflow-y-auto"
          >
            <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-2 text-[12.5px] font-semibold text-amber-400">
                <Palette size={15} />
                <span>Select Theme</span>
              </div>
              <button
                onClick={() => setIsSwitcherOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                title="Close Switcher"
              >
                <X size={14} />
              </button>
            </div>

            <p className="mb-2.5 text-[10.5px] text-slate-400">
              Click any theme below (auto-closes modal so homepage is fully visible):
            </p>

            <div className="space-y-1.5">
              {(Object.keys(THEMES) as ThemeId[]).map((id) => {
                const t = THEMES[id];
                const isSelected = id === themeId;
                return (
                  <button
                    key={id}
                    onClick={() => {
                      setThemeId(id);
                      setIsSwitcherOpen(false);
                    }}
                    className={`w-full text-left rounded-lg p-2 border transition-all duration-150 flex items-center justify-between ${
                      isSelected
                        ? "border-amber-400 bg-amber-500/20 shadow-sm"
                        : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.08]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {t.dots.map((color, i) => (
                          <span
                            key={i}
                            className="h-2.5 w-2.5 rounded-full border border-black/40"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <div>
                        <div className="text-[11.5px] font-medium text-slate-100 flex items-center gap-1">
                          {t.name}
                          {isSelected && <Check size={12} className="text-amber-400" />}
                        </div>
                      </div>
                    </div>

                    <span className="text-[9px] font-medium opacity-75">
                      {t.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsSwitcherOpen(true)}
            className="group flex items-center gap-2 rounded-full border border-amber-400/40 bg-slate-950/90 px-3.5 py-2 text-[12px] font-medium text-amber-300 shadow-xl backdrop-blur-xl transition-colors hover:bg-slate-900"
          >
            <Palette size={15} className="text-amber-400" />
            <span>Theme: <strong className="text-white font-semibold">{activeTheme.name.split(" ")[1] || activeTheme.name}</strong></span>
          </motion.button>
        )}
      </div>

      {/* Nav */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-500 ${activeTheme.navBg}`}>
        <div className="mx-auto flex h-16 max-w-screen-xl items-center justify-between px-6 lg:px-10">
          <div className="flex items-center gap-2.5">
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative flex items-center justify-center"
            >
              <Shield size={22} className="text-amber-400" fill="currentColor" fillOpacity={0.2} />
              <span className="absolute text-[9px] font-bold text-amber-300">🇮🇳</span>
            </motion.div>
            <div className="flex flex-col">
              <span className="text-[16.5px] font-semibold tracking-tight" style={displayFont}>
                Rajniti OS <span className="ml-1 text-[12.5px] font-normal opacity-90">| राजनीति OS</span>
              </span>
              <span className="text-[9.5px] tracking-wider opacity-70 font-medium">FOR INDIAN PUBLIC LEADERS</span>
            </div>
          </div>
          
          <nav className="hidden items-center gap-8 md:flex text-[13.5px] font-medium opacity-90">
            <a href="#product" className="transition-opacity hover:opacity-100">
              Modules
            </a>
            <a href="#governance" className="transition-opacity hover:opacity-100">
              Bharat Principles
            </a>
            <a href="#intelligence" className="transition-opacity hover:opacity-100">
              Command AI
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <GoogleLoginButton variant="navbar" />

            <button
              onClick={() => setIsSwitcherOpen(!isSwitcherOpen)}
              className="hidden sm:flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11.5px] font-medium text-amber-300 hover:bg-amber-500/20"
              title="Test Color Schemes"
            >
              <Palette size={13} />
              <span>Theme</span>
            </button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={goPrimary}
              className={`rounded-md px-4 py-2 text-[13px] font-medium transition-all duration-200 ${activeTheme.primaryBtn}`}
            >
              {primaryLabel}
            </motion.button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className={`relative overflow-hidden pb-24 pt-16 lg:pt-24 transition-colors duration-500 ${activeTheme.heroBg}`}>
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
        
        <div className="relative mx-auto grid max-w-screen-xl gap-16 px-6 lg:grid-cols-12 lg:px-10">
          <div className="flex flex-col gap-7 lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-1.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] shadow-sm ${activeTheme.accentBadge}`}
            >
              <BadgeCheck size={14} />
              🇮🇳 AI Command Center for Indian Public Leaders
            </motion.div>
            
            {/* Animated Rotating Headline */}
            <h1
              className="text-[clamp(2.4rem,5.2vw,3.6rem)] font-semibold leading-[1.08] tracking-[-0.03em]"
              style={displayFont}
            >
              Every{" "}
              <AnimatePresence mode="wait">
                <motion.span
                  key={targetIndex}
                  initial={{ opacity: 0, y: 12, rotateX: -20 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  exit={{ opacity: 0, y: -12, rotateX: 20 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="inline-block text-amber-500 font-bold"
                >
                  {ROTATING_TARGETS[targetIndex]}
                </motion.span>
              </AnimatePresence>
              <br />
              Every Office Record.
              <br />
              <span className={activeTheme.headingGradient}>
                One Operating System.
              </span>
            </h1>

            <p
              className={`max-w-lg text-[15.5px] leading-relaxed ${activeTheme.subText}`}
            >
              <strong>Rajniti OS</strong> is the AI Operating System tailored for Indian Parliamentary &amp; State Constituency Offices — unifying Jan Sunwai WhatsApp grievances, media monitoring, speechwriting, and booth-level intelligence on one secure platform.
            </p>

            {/* Indian Representative Badges */}
            <div
              className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] opacity-80"
            >
              <span className="font-semibold mr-1">Designed for:</span>
              {indianRoles.map((role) => (
                <motion.span
                  key={role}
                  whileHover={{ scale: 1.05, y: -2 }}
                  className={`rounded-md border px-2.5 py-1 backdrop-blur-sm cursor-default transition-all ${activeTheme.cardBg} ${activeTheme.cardBorder}`}
                >
                  {role}
                </motion.span>
              ))}
            </div>

            <div
              className="flex flex-wrap items-center gap-3 pt-2"
            >
              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={goPrimary}
                className={`group flex items-center gap-2 rounded-md px-5.5 py-3 text-[14px] font-medium transition-all duration-200 ${activeTheme.primaryBtn}`}
              >
                {primaryLabel}
                <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
              </motion.button>
              
              <motion.a
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                href="#product"
                className={`flex items-center gap-2 rounded-md px-5 py-3 text-[14px] font-medium transition-all duration-200 ${activeTheme.secondaryBtn}`}
              >
                Explore Modules
                <ArrowDown size={14} />
              </motion.a>
            </div>

            <p
              className="text-[11.5px] opacity-60"
            >
              🔒 No sign-up required — your office profile &amp; data stay 100% private in your browser.
            </p>
          </div>

          {/* Hero Visual — 3D Interactive Tilt & Levitation Command Interface Preview */}
          <div className="relative lg:col-span-7">
            <motion.div
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              animate={{
                rotateX: tilt.rotateX,
                rotateY: tilt.rotateY,
                y: [0, -6, 0],
              }}
              transition={{
                y: { duration: 5, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" },
                rotateX: { type: "spring", stiffness: 300, damping: 20 },
                rotateY: { type: "spring", stiffness: 300, damping: 20 },
              }}
              style={{ transformStyle: "preserve-3d", perspective: 1000 }}
              className={`overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-2xl transition-all duration-300 cursor-pointer ${activeTheme.cardBg} ${activeTheme.cardBorder}`}
            >
              {/* Window Header */}
              <div className="flex h-11 items-center justify-between border-b border-white/10 bg-black/20 px-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10.5px] font-mono uppercase tracking-wider opacity-80">
                    CONSTITUENCY COMMAND INTERFACE · R-OS
                  </span>
                </div>
                <div className="text-[10px] opacity-60 font-mono flex items-center gap-1">
                  <Activity size={10} className="text-emerald-400 animate-pulse" />
                  BHARAT-v1.0
                </div>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-3 p-4 border-b border-white/10 bg-black/10">
                <PreviewStat label="MPLAD / Dev Progress" value={`${kept}%`} trend="+4% this month" theme={activeTheme} />
                <PreviewStat label="Jan Sunwai Resolution" value={`${closure}%`} trend="Target 75%" theme={activeTheme} />
                <PreviewStat label="Booth Preparedness" value="A+" trend="High Readiness" theme={activeTheme} />
              </div>

              {/* Cycling Animated Alerts Stream */}
              <div className="space-y-3 p-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={alertIdx}
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5"
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-400">
                        <span className="live-pulse-dot h-2 w-2 rounded-full bg-rose-500" />
                        LIVE · WAR DESK ALERT
                      </div>
                      <span className="text-[10px] text-rose-300/80 font-mono">{LIVE_ALERTS[alertIdx].time}</span>
                    </div>
                    <div className="text-[12.5px] font-medium">
                      {LIVE_ALERTS[alertIdx].title} breaking on {LIVE_ALERTS[alertIdx].source}.
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-[11px] opacity-80">
                      <span className={`rounded px-1.5 py-0.5 border ${
                        LIVE_ALERTS[alertIdx].sentiment === "Positive"
                          ? "bg-emerald-950/80 text-emerald-300 border-emerald-800/40"
                          : LIVE_ALERTS[alertIdx].sentiment === "Negative"
                          ? "bg-rose-950/80 text-rose-200 border-rose-800/40"
                          : "bg-amber-950/80 text-amber-200 border-amber-800/40"
                      }`}>
                        Sentiment: {LIVE_ALERTS[alertIdx].sentiment}
                      </span>
                      <span>• Recommended response generated by AI</span>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 transition">
                  <div className="mb-1 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-400">
                      <PhoneCall size={12} />
                      JAN SUNWAI (जनसुनवाई) HELPLINE
                    </div>
                    <span className="text-[10px] text-amber-300 font-mono">Today's Summary</span>
                  </div>
                  <div className="text-[12.5px]">
                    42 WhatsApp grievances received today. Top categories: Drinking water, PWD road repairs, and Ration card applications.
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Floating 3D Badge */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className={`absolute -right-4 top-8 hidden items-center gap-3 rounded-xl border p-3.5 shadow-2xl backdrop-blur-xl sm:flex transition-all ${activeTheme.cardBg} ${activeTheme.cardBorder}`}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
                <Landmark size={20} />
              </div>
              <div>
                <div className="text-[9.5px] uppercase tracking-wider opacity-70 font-medium">Governance Grounding</div>
                <div className="text-[12.5px] font-semibold">100% Real Office Records</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Quote Banner */}
      <section className={`border-y transition-colors duration-500 py-6 ${activeTheme.principlesBg}`}>
        <div className="mx-auto max-w-screen-xl px-6 text-center lg:px-10">
          <div className="flex items-center justify-center gap-2 text-[14px] tracking-wide font-medium">
            <Zap size={16} className="text-amber-500 animate-pulse" />
            <span>"राजधर्म और सुशासन — Transforming public representation into proactive, data-grounded governance."</span>
          </div>
        </div>
      </section>

      {/* Principles Section */}
      <section id="governance" className={`py-16 transition-colors duration-500 ${activeTheme.principlesBg}`}>
        <div className="mx-auto max-w-screen-xl px-6 lg:px-10">
          <p className="mb-10 text-center text-[11px] font-semibold uppercase tracking-[0.2em] opacity-80">
            Built for Indian Electoral Geography &amp; Governance
          </p>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4">
            {principles.map((p) => (
              <motion.div
                key={p.title}
                whileHover={{ scale: 1.04, y: -4 }}
                className="flex flex-col items-center gap-3 text-center cursor-default"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-black/10 shadow-inner">
                  <p.icon size={20} />
                </div>
                <div className="text-[14px] font-semibold">{p.title}</div>
                <div className="text-[12.5px] leading-relaxed opacity-80">{p.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Product modules with 3D Spring Tilt Hover Animations */}
      <section id="product" className={`py-24 transition-colors duration-500 ${activeTheme.productBg} ${activeTheme.mainText}`}>
        <div className="mx-auto max-w-screen-xl px-6 lg:px-10">
          <div className="mb-14 max-w-2xl">
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-amber-500">
              Constituency Intelligence Modules
            </div>
            <h2 className="text-[clamp(1.85rem,3.2vw,2.2rem)] font-semibold tracking-tight" style={displayFont}>
              Six Core Desks. One Unified Memory.
            </h2>
            <p className={`mt-3 text-[15px] leading-relaxed ${activeTheme.subText}`}>
              Every module feeds into your office's master database — ensuring no citizen request, promise, or media narrative is lost across terms.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((m) => (
              <motion.button
                key={m.title}
                whileHover={{ scale: 1.03, y: -6, rotateX: 2, rotateY: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 350, damping: 22 }}
                onClick={() => navigate(isComplete ? m.route : "/onboarding")}
                className={`group flex flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-300 ${activeTheme.cardBg} ${activeTheme.cardBorder}`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 transition-transform duration-200 group-hover:scale-110">
                      <m.icon size={20} />
                    </div>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${activeTheme.accentBadge}`}>
                      {m.badge}
                    </span>
                  </div>
                  <div className="text-[15px] font-semibold">{m.title}</div>
                  <div className={`mt-2 text-[13px] leading-relaxed ${activeTheme.subText}`}>{m.desc}</div>
                  <div className="mt-3 text-[12px] leading-relaxed opacity-75 italic">{m.detail}</div>
                </div>
                
                <div className="mt-6 flex items-center gap-1.5 border-t border-current/10 pt-4 text-[12.5px] font-medium text-amber-500 group-hover:underline">
                  Open {m.title.split(" ")[0]}
                  <ArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Security / principles detail */}
      <section className={`py-24 transition-colors duration-500 ${activeTheme.securityBg} ${activeTheme.mainText}`}>
        <div className="mx-auto max-w-screen-xl px-6 lg:px-10">
          <div className="mb-14 max-w-xl">
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-amber-500">
              Constituency Privacy &amp; Data Security
            </div>
            <h2 className="text-[clamp(1.75rem,3vw,2rem)] font-semibold tracking-tight" style={displayFont}>
              Ground Reality First. Zero Fabrication.
            </h2>
            <p className={`mt-3 text-[14.5px] leading-relaxed ${activeTheme.subText}`}>
              Designed specifically for public offices requiring complete confidentiality, vernacular accuracy, and zero fake data.
            </p>
          </div>
          
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((p) => (
              <motion.div
                key={p.title}
                whileHover={{ scale: 1.03, y: -4 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={`rounded-2xl border p-6 transition-all duration-200 ${activeTheme.cardBg} ${activeTheme.cardBorder}`}
              >
                <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                  <p.icon size={18} />
                </div>
                <div className="text-[14px] font-semibold">{p.title}</div>
                <div className={`mt-2 text-[12.5px] leading-relaxed ${activeTheme.subText}`}>{p.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section id="intelligence" className={`py-24 text-center transition-colors duration-500 ${activeTheme.ctaBg}`}>
        <div className="mx-auto max-w-screen-xl px-6 lg:px-10">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-amber-400/30 bg-amber-500/10 text-amber-400"
          >
            <Vote size={22} />
          </motion.div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.3rem)] font-semibold tracking-tight" style={displayFont}>
            Empower Your Office with AI Leadership Memory
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] opacity-90">
            Set up your parliamentary or assembly constituency office in under two minutes — everything else builds automatically from your daily workflow.
          </p>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={goPrimary}
            className={`mx-auto mt-8 flex items-center gap-2 rounded-md px-7 py-3.5 text-[15px] font-medium transition-all duration-200 ${activeTheme.primaryBtn}`}
          >
            {primaryLabel}
            <ArrowRight size={16} />
          </motion.button>
        </div>
      </section>

      {/* Footer */}
      <footer className={`py-12 transition-colors duration-500 ${activeTheme.footerBg}`}>
        <div className="mx-auto flex max-w-screen-xl flex-col items-center gap-4 px-6 text-center lg:px-10">
          <div className="flex items-center gap-2.5">
            <Shield size={18} className="text-amber-400" fill="currentColor" fillOpacity={0.2} />
            <span className="text-[15px] font-semibold" style={displayFont}>
              Rajniti OS · राजनीति OS
            </span>
          </div>
          <p className="max-w-md text-[12.5px] opacity-70">
            The AI Operating System for Indian Public Leadership — empowering MPs, MLAs, Corporators &amp; District Leaders across Bharat.
          </p>
          <div className="mt-2 text-[11px] opacity-50">
            © {new Date().getFullYear()} Rajniti OS. Built for Public Governance.
          </div>
        </div>
      </footer>
    </div>
  );
}

function PreviewStat({ label, value, trend, theme }: { label: string; value: string; trend: string; theme: ColorTheme }) {
  return (
    <motion.div
      whileHover={{ scale: 1.04 }}
      className={`rounded-xl border p-3.5 transition-colors duration-200 ${theme.cardBg} border-white/10`}
    >
      <div className="text-[10px] uppercase tracking-wide opacity-70 font-medium">{label}</div>
      <div className="mt-1 text-[17px] font-semibold tabular-nums">{value}</div>
      <div className="mt-1 text-[10px] text-amber-400 flex items-center gap-1">
        <CheckCircle2 size={10} />
        {trend}
      </div>
    </motion.div>
  );
}
