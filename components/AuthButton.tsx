"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase/client";
import {
  LogIn,
  LogOut,
  Key,
  Mail,
  ShieldAlert,
  ChevronDown,
  X,
  Eye,
  EyeOff,
} from "lucide-react";

const REMEMBER_ME_KEY = "lastscene_remember_me";
const REMEMBERED_EMAIL_KEY = "lastscene_remembered_email";
const SESSION_ACTIVE_KEY = "lastscene_session_active";

function getFriendlyAuthError(message?: string): string {
  const msg = (message || "").toLowerCase();
  if (msg.includes("invalid login credentials")) {
    return "Incorrect email or password. Please check and try again.";
  }
  if (msg.includes("email not confirmed")) {
    return "Please verify your email address before signing in.";
  }
  if (msg.includes("too many requests") || msg.includes("rate limit")) {
    return "Too many login attempts. Please wait a moment and try again.";
  }
  if (msg.includes("failed to fetch") || msg.includes("network")) {
    return "Unable to connect to the server. Please check your internet connection.";
  }
  return message || "Unable to sign in. Please try again.";
}

interface AuthButtonProps {
  initialEmail?: string | null;
}

export default function AuthButton({ initialEmail }: AuthButtonProps = {}) {
  const router = useRouter();
  const [user, setUser] = useState<{ email?: string } | null>(
    initialEmail ? { email: initialEmail } : null,
  );
  const [loading, setLoading] = useState(initialEmail === undefined);
  const [isOpen, setIsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [isRefreshing, startRefreshTransition] = useTransition();
  const emailInputRef = useRef<HTMLInputElement>(null);

  // Monitor auth state changes and enforce "Remember me"
  useEffect(() => {
    const getSession = async () => {
      const shouldRemember = localStorage.getItem(REMEMBER_ME_KEY);
      const isSessionActive = sessionStorage.getItem(SESSION_ACTIVE_KEY);

      if (shouldRemember === "false" && !isSessionActive) {
        await supabase.auth.signOut();
        localStorage.removeItem(REMEMBER_ME_KEY);
        setUser(null);
        setLoading(false);
        router.refresh();
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  const handleOpen = () => {
    const savedEmail = localStorage.getItem(REMEMBERED_EMAIL_KEY) || "";
    const savedRemember = localStorage.getItem(REMEMBER_ME_KEY);
    setIsOpen(true);
    setAuthError(null);
    setEmail(savedEmail);
    setPassword("");
    setShowPassword(false);
    setRememberMe(savedRemember !== "false");
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setAuthError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;

      if (rememberMe) {
        localStorage.setItem(REMEMBER_ME_KEY, "true");
        localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
        sessionStorage.removeItem(SESSION_ACTIVE_KEY);
      } else {
        localStorage.setItem(REMEMBER_ME_KEY, "false");
        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        sessionStorage.setItem(SESSION_ACTIVE_KEY, "true");
      }

      setIsOpen(false);
      startRefreshTransition(() => {
        router.refresh();
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : undefined;
      setAuthError(getFriendlyAuthError(message));
    } finally {
      setActionLoading(false);
    }
  };

  const handleSignOut = async () => {
    sessionStorage.removeItem(SESSION_ACTIVE_KEY);
    if (localStorage.getItem(REMEMBER_ME_KEY) === "false") {
      localStorage.removeItem(REMEMBER_ME_KEY);
    }
    await supabase.auth.signOut();
    window.location.reload(); // Refresh to clean any cached state
  };

  if (loading) {
    return (
      <div className="w-8 h-8 rounded-full border-2 border-amber-500/20 border-t-amber-500 animate-spin" />
    );
  }

  return (
    <>
      {user ? (
        <div className="relative">
          {/* User profile capsule trigger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Account menu"
            className="flex items-center gap-1.5 sm:gap-2 bg-[#0e0e10]/80 hover:bg-[#141417] border border-white/5 hover:border-white/10 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-semibold text-zinc-300 transition-all duration-200 active:scale-95 cursor-pointer select-none"
          >
            <div className="w-6 h-6 sm:w-5 sm:h-5 bg-amber-500/10 border border-amber-500/30 text-amber-500 rounded-full flex items-center justify-center text-[10px] font-extrabold uppercase shrink-0">
              {user.email?.substring(0, 2) || "U"}
            </div>
            <span className="hidden sm:inline max-w-[120px] truncate">
              {user.email?.split("@")[0]}
            </span>
            <ChevronDown size={14} className="text-zinc-400 shrink-0" />
          </button>

          {menuOpen && (
            <>
              {/* Click outside backdrop */}
              <div
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setMenuOpen(false)}
              />
              {/* Popover Dropdown Card */}
              <div className="absolute right-0 mt-2 w-48 bg-[#0e0e10]/95 border border-white/10 rounded-xl p-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.8)] z-50 origin-top-right animate-scale-up-top-right">
                <div className="px-2 py-1.5 border-b border-white/5 mb-1.5">
                  <span className="block text-[9px] font-extrabold text-zinc-500 uppercase tracking-wider">
                    Logged in as
                  </span>
                  <span
                    className="block text-xs font-medium text-white truncate mt-0.5"
                    title={user.email}
                  >
                    {user.email}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    handleSignOut();
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-red-500/10 text-zinc-400 hover:text-red-400 rounded-lg text-xs font-semibold transition-colors cursor-pointer text-left"
                >
                  <LogOut size={13} className="shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        <button
          onClick={handleOpen}
          className="flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs sm:text-sm rounded-xl transition-all duration-300 cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.2)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] active:scale-95"
        >
          <LogIn size={14} strokeWidth={2.5} />
          <span>Sign In</span>
        </button>
      )}

      {/* Auth Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md animate-fade-in"
            onClick={handleClose}
          />

          {/* Modal Card */}
          <div className="relative bg-[#0e0e10]/90 border border-white/10 rounded-2xl w-full max-w-md p-6 sm:p-8 overflow-hidden shadow-2xl animate-scale-up">
            {/* Spotlight projector glow in modal */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-amber-500/10 rounded-full blur-[80px] pointer-events-none" />

            <div className="text-center mb-6">
              <h3 className="text-2xl font-black text-white tracking-tight uppercase">
                Enter Vault
              </h3>
              <p className="text-zinc-500 text-xs mt-1.5">
                Log in to manage and customize your cinema log.
              </p>
            </div>

            {/* Error Message */}
            {authError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-xl text-xs font-semibold mb-4 flex items-start gap-2.5">
                <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-4 relative z-10">
              <div>
                <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  <Mail size={12} className="text-amber-500" />
                  Email Address
                </label>
                <div className="relative">
                  <input
                    ref={emailInputRef}
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-4 pr-10 py-3 rounded-xl border border-white/10 bg-white/5 text-white text-sm placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                  />
                  {email && (
                    <button
                      type="button"
                      onClick={() => {
                        setEmail("");
                        emailInputRef.current?.focus();
                      }}
                      aria-label="Clear email"
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  <Key size={12} className="text-amber-500" />
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-4 pr-10 py-3 rounded-xl border border-white/10 bg-white/5 text-white text-sm placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-white/5 accent-amber-500 cursor-pointer"
                />
                <span className="text-xs text-zinc-300 font-medium">
                  Remember me
                </span>
              </label>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 active:scale-95 text-black font-extrabold text-sm rounded-xl transition-all disabled:opacity-50 cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.2)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] mt-6"
              >
                {actionLoading ? "Connecting..." : "Authenticate"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Post-login Refresh Loading Overlay */}
      {isRefreshing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="w-11 h-11 rounded-full border-3 border-amber-500/20 border-t-amber-500 animate-spin" />
        </div>
      )}
    </>
  );
}
