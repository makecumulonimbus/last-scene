"use client";

import { useState, useEffect } from "react";
import { Plus, X } from "lucide-react";
import MovieForm from "./MovieForm";
import { MediaType } from "@/types";
import { supabase } from "@/utils/supabase/client";

type AddMovieButtonProps = {
  defaultType?: MediaType;
  isAuthenticated?: boolean;
};

export default function AddMovieButton({
  defaultType = "movie",
  isAuthenticated = false,
}: AddMovieButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(isAuthenticated ? true : null);
  const [loading, setLoading] = useState(!isAuthenticated);

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setLoading(false);
    };
    checkUser();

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

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (loading || !user) return null;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center h-fit shrink-0 whitespace-nowrap gap-1.5 sm:gap-2 px-3 py-2 sm:px-5 sm:py-3 bg-amber-500 hover:bg-amber-400 active:scale-95 text-black text-xs sm:text-sm rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.25)] hover:shadow-[0_0_25px_rgba(245,158,11,0.45)] cursor-pointer"
      >
        <Plus className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={2.5} />
        <span>
          Add {defaultType.charAt(0).toUpperCase() + defaultType.slice(1)}
        </span>
      </button>

      {/* Modal Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="fixed inset-0" aria-hidden="true" />

          <div className="relative glass-modal max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-white/10 z-10 animate-slide-up">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            <div className="mb-6">
              <h2 className="text-2xl font-extrabold text-amber-500 tracking-wider uppercase">
                Add New {defaultType}
              </h2>
              <p className="text-zinc-400 text-sm mt-1">
                Enter details to archive this {defaultType} in LastScene.
              </p>
            </div>

            <MovieForm
              defaultType={defaultType}
              onClose={() => setIsOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
