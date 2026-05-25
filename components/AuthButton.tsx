"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/utils/supabase/client";
import {
  User,
  LogIn,
  LogOut,
  Key,
  Mail,
  ShieldAlert,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";

export default function AuthButton() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Monitor auth state changes
  useEffect(() => {
    const getSession = async () => {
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
  }, []);

  const handleOpen = () => {
    setIsOpen(true);
    setAuthError(null);
    setAuthSuccess(null);
    setEmail("");
    setPassword("");
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setAuthError(null);
    setAuthSuccess(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;

      setAuthSuccess("Logged in successfully!");
      setTimeout(() => handleClose(), 1000);
    } catch (err: any) {
      setAuthError(err.message || "An error occurred during authentication.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSignOut = async () => {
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
            className="flex items-center gap-2 bg-[#0e0e10]/80 hover:bg-[#141417] border border-white/5 hover:border-white/10 px-3 py-2 rounded-xl text-xs font-semibold text-zinc-300 transition-all duration-200 active:scale-95 cursor-pointer select-none"
          >
            <div className="w-5 h-5 bg-amber-500/10 border border-amber-500/30 text-amber-500 rounded-full flex items-center justify-center text-[10px] font-extrabold uppercase shrink-0">
              {user.email?.substring(0, 2) || "U"}
            </div>
            <span className="max-w-[70px] sm:max-w-[120px] truncate">
              {user.email?.split("@")[0]}
            </span>
            <ChevronDown size={14} className="text-zinc-400" />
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

            {/* Success Message */}
            {authSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl text-xs font-semibold mb-4 flex items-start gap-2.5">
                <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                <span>{authSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-4 relative z-10">
              <div>
                <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  <Mail size={12} className="text-amber-500" />
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white text-sm placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  <Key size={12} className="text-amber-500" />
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white text-sm placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                />
              </div>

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
    </>
  );
}
