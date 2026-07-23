import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { UserCheck } from "lucide-react";

interface GoogleLoginButtonProps {
  variant?: "default" | "compact" | "hero" | "navbar";
  onSuccess?: () => void;
  label?: string;
}

export function GoogleLoginButton({
  variant = "default",
  onSuccess,
  label,
}: GoogleLoginButtonProps) {
  const { user, isAuthenticated, loginWithGoogle, logout, loading } = useAuth();

  const handleAction = async () => {
    if (isAuthenticated) {
      await logout();
    } else {
      await loginWithGoogle();
      if (onSuccess) onSuccess();
    }
  };

  if (isAuthenticated && user) {
    if (variant === "navbar") {
      return (
        <div className="flex items-center gap-2 rounded-full border border-amber-500/30 bg-slate-900/80 py-1 pl-1.5 pr-3 text-[12px] text-slate-100 backdrop-blur-md">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || "Google User"}
              className="h-6 w-6 rounded-full object-cover border border-amber-400/40"
            />
          ) : (
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-300">
              {user.displayName ? user.displayName.charAt(0) : "G"}
            </div>
          )}
          <span className="max-w-[100px] truncate font-medium text-slate-200">
            {user.displayName || user.email}
          </span>
          <button
            onClick={handleAction}
            className="ml-1 text-[10.5px] text-rose-400 hover:text-rose-300 font-semibold"
            title="Sign Out"
          >
            Out
          </button>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-[13px] text-emerald-200">
        <UserCheck size={18} className="text-emerald-400" />
        <div>
          <div className="font-semibold text-emerald-100">
            Signed in as {user.displayName || user.email}
          </div>
          <button
            onClick={handleAction}
            className="text-[11.5px] text-rose-400 underline hover:text-rose-300"
          >
            Sign out of Google
          </button>
        </div>
      </div>
    );
  }

  // Google Sign-In Button (Logged Out)
  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleAction}
      disabled={loading}
      className={`group flex items-center justify-center gap-2.5 rounded-lg border border-slate-700 bg-slate-900/90 font-medium text-slate-100 shadow-md backdrop-blur-md transition-all duration-200 hover:border-amber-400/50 hover:bg-slate-800 ${
        variant === "hero"
          ? "px-6 py-3 text-[14.5px]"
          : variant === "compact" || variant === "navbar"
          ? "px-3.5 py-1.5 text-[12.5px]"
          : "px-5 py-2.5 text-[13.5px]"
      }`}
    >
      {/* Official Google G Logo SVG */}
      <svg className="h-4 w-4" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.15C3.26 21.3 7.35 24 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.39l3.99-3.15z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.7 1.29 6.61l3.99 3.15c.95-2.85 3.6-4.96 6.72-4.96z"
        />
      </svg>
      <span>{label || (loading ? "Signing in..." : "Sign in with Google")}</span>
    </motion.button>
  );
}
