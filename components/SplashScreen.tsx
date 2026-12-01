"use client";

import { useEffect, useState, useCallback } from "react";
import { LottieLight } from "lottie-react";
import cinemaData from "@/public/animations/cinema.json";

const SPLASH_STORAGE_KEY = "lastscene_last_splash_date";

export default function SplashScreen() {
  const [isVisible, setIsVisible] = useState(false);
  const [isFinished, setIsFinished] = useState(true);

  const handleAnimationComplete = useCallback(() => {
    setIsVisible(false);
    setTimeout(() => {
      setIsFinished(true);
    }, 1000);
  }, []);

  useEffect(() => {
    const lastSeenDate = localStorage.getItem(SPLASH_STORAGE_KEY);
    const today = new Date().toLocaleDateString();

    if (lastSeenDate !== today) {
      localStorage.setItem(SPLASH_STORAGE_KEY, today);

      const mountTimer = setTimeout(() => {
        setIsFinished(false);
      }, 0);

      const showTimer = setTimeout(() => {
        setIsVisible(true);
      }, 20);

      const hideTimer = setTimeout(() => {
        handleAnimationComplete();
      }, 3500);

      return () => {
        clearTimeout(mountTimer);
        clearTimeout(showTimer);
        clearTimeout(hideTimer);
      };
    }
  }, [handleAnimationComplete]);

  if (isFinished) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-[#030303] transition-opacity duration-1000 ease-in-out pointer-events-auto select-none cursor-default ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Subtle Grid Background */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#1a1a1a 1px, transparent 1px), linear-gradient(90deg, #1a1a1a 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Ambient Amber Projector Glow */}
      <div className="projector-glow" />

      {/* Amber Scanning Line */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="w-full h-[2px] bg-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.5)] animate-[splash-scan_3s_linear_infinite] absolute top-[-10%]" />
      </div>

      <div className="relative flex flex-col items-center pointer-events-none px-4">
        {/* Central Lottie Visual */}
        <div className="relative w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 flex items-center justify-center mb-4">
          <div className="absolute inset-0 scale-125 opacity-35 blur-md">
            <LottieLight
              src={cinemaData}
              autoplay
              loop
              style={{ width: "100%", height: "100%" }}
            />
          </div>

          <div className="absolute inset-0 scale-100">
            <LottieLight
              src={cinemaData}
              autoplay
              loop
              style={{ width: "100%", height: "100%" }}
            />
          </div>
        </div>

        {/* Brand Text */}
        <div className="text-center">
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-black text-white tracking-tighter mb-4 uppercase">
            LAST{" "}
            <span className="text-amber-500 drop-shadow-[0_0_20px_rgba(245,158,11,0.65)]">
              SCENE
            </span>
          </h1>

          <div className="h-[1px] w-56 sm:w-64 bg-gradient-to-r from-transparent via-amber-500/50 to-transparent mx-auto mb-5" />

          <p className="text-white/40 text-xs sm:text-sm tracking-[0.45em] uppercase font-light">
            Your Personal Film Vault
          </p>
        </div>
      </div>
    </div>
  );
}
