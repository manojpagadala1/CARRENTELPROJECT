import { useState } from "react";
import { Palette, Sparkles, X } from "lucide-react";
import {
  useThemeAtmosphere,
  type AtmospherePreset,
} from "../hooks/useThemeAtmosphere";
import { useReducedMotion } from "../hooks/useReducedMotion";

const PRESET_OPTIONS: { id: AtmospherePreset; label: string; dot: string }[] = [
  { id: "auto", label: "Auto Scroll", dot: "bg-gradient-to-r from-sky-400 via-violet-400 to-rose-400" },
  { id: "cyber", label: "Cobalt", dot: "bg-sky-400" },
  { id: "violet", label: "Neon Indigo", dot: "bg-violet-400" },
  { id: "emerald", label: "Emerald", dot: "bg-emerald-400" },
  { id: "crimson", label: "Crimson", dot: "bg-red-500" },
  { id: "solar", label: "Twilight Gold", dot: "bg-amber-400" },
];

export function DynamicAtmosphere() {
  const { preset, setPreset, activeLabel } = useThemeAtmosphere();
  const reduced = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      {/* Scroll- & Mouse-Reactive Global Background Engine */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-300"
        style={{ backgroundColor: "var(--theme-bg, #040918)" }}
      >
        {/* Dynamic Primary Aurora Blob — tracks mouse & scroll */}
        <div
          className="absolute h-[62vw] w-[62vw] max-h-[820px] max-w-[820px] rounded-full blur-[130px] opacity-40"
          style={{
            left: "calc(var(--mouse-px, 50%) - 30vw)",
            top: "calc(var(--mouse-py, 35%) - 28vw)",
            background:
              "radial-gradient(circle, rgba(var(--theme-primary-rgb, 14,165,233), 0.72) 0%, rgba(var(--theme-primary-rgb, 14,165,233), 0.14) 55%, transparent 75%)",
            transform: reduced
              ? undefined
              : "translate3d(calc(var(--mouse-x, 0) * 40px), calc(var(--scroll-progress, 0) * -120px), 0)",
          }}
        />

        {/* Secondary Counter-Drifting Aurora Blob */}
        <div
          className="absolute -bottom-32 right-[-10vw] h-[56vw] w-[56vw] max-h-[760px] max-w-[760px] rounded-full blur-[140px] opacity-35"
          style={{
            background:
              "radial-gradient(circle, rgba(var(--theme-secondary-rgb, 56,189,248), 0.65) 0%, rgba(var(--theme-secondary-rgb, 56,189,248), 0.08) 60%, transparent 78%)",
            transform: reduced
              ? undefined
              : "translate3d(calc(var(--mouse-x, 0) * -65px), calc(var(--mouse-y, 0) * -45px - var(--scroll-progress, 0) * 160px), 0)",
          }}
        />

        {/* Accent Energy Ribbon (Red / Gold / Magenta depending on scroll zone) */}
        <div
          className="absolute left-[-12vw] top-[40%] h-[42vw] w-[42vw] max-h-[580px] max-w-[580px] rounded-full blur-[125px] opacity-25"
          style={{
            background:
              "radial-gradient(circle, rgba(var(--theme-accent-rgb, 239,68,68), 0.72) 0%, transparent 70%)",
            transform: reduced
              ? undefined
              : "translate3d(calc(var(--scroll-progress, 0) * 260px + var(--mouse-x, 0) * 30px), calc(var(--mouse-y, 0) * 50px), 0)",
          }}
        />

        {/* Dynamic Tilt Perspective Grid */}
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(var(--theme-secondary-rgb, 56,189,248), 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(var(--theme-primary-rgb, 14,165,233), 0.22) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse 85% 70% at var(--mouse-px, 50%) var(--mouse-py, 40%), black 0%, rgba(0,0,0,0.45) 45%, transparent 82%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 85% 70% at var(--mouse-px, 50%) var(--mouse-py, 40%), black 0%, rgba(0,0,0,0.45) 45%, transparent 82%)",
          }}
        />

        {/* Subtle Chromatic Scanlines / Speed Sheen on Scroll */}
        {!reduced && (
          <div
            className="absolute inset-0 transition-opacity duration-200"
            style={{
              opacity: "calc(0.06 + var(--scroll-energy, 0) * 0.24)",
              backgroundImage:
                "repeating-linear-gradient(125deg, transparent 0px, transparent 90px, rgba(var(--theme-secondary-rgb, 56,189,248), 0.14) 91px, transparent 94px)",
              transform: "translate3d(calc(var(--mouse-x, 0) * -28px), 0, 0)",
            }}
          />
        )}

        {/* Cinematic Ambient Vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 32%, rgba(2, 4, 10, 0.72) 100%)",
          }}
        />
      </div>

      {/* Top Scroll Progress Laser Line */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left"
        style={{
          transform: "scaleX(var(--scroll-progress, 0))",
          background:
            "linear-gradient(90deg, var(--theme-primary), var(--theme-secondary), var(--theme-accent))",
          boxShadow: "0 0 18px 2px rgba(var(--theme-primary-rgb, 14,165,233), 0.75)",
        }}
      />

      {/* Interactive Atmosphere Switcher Pill (bottom-left) */}
      <div className="fixed bottom-5 left-5 z-40 flex flex-col items-start gap-2">
        {menuOpen && (
          <div className="glass-panel rounded-2xl border border-white/15 bg-navy-950/90 p-3 shadow-2xl backdrop-blur-xl">
            <div className="mb-2 flex items-center justify-between gap-4 border-b border-white/10 pb-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-300">
                <Sparkles className="h-3 w-3" style={{ color: "var(--theme-secondary)" }} />
                Atmosphere
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="text-slate-400 hover:text-white"
                aria-label="Close theme menu"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {PRESET_OPTIONS.map((opt) => {
                const active = preset === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPreset(opt.id)}
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition ${
                      active
                        ? "border-white/40 bg-white/15 text-white"
                        : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${opt.dot}`} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-navy-950/75 px-3.5 py-2 text-[11px] font-semibold text-white backdrop-blur-xl transition-all hover:scale-105 hover:border-white/40"
          style={{
            boxShadow: "0 0 24px -6px rgba(var(--theme-primary-rgb, 14,165,233), 0.65)",
          }}
        >
          <Palette className="h-3.5 w-3.5" style={{ color: "var(--theme-secondary)" }} />
          <span className="hidden sm:inline">{activeLabel}</span>
          <span
            className="h-2 w-2 rounded-full animate-pulse"
            style={{ backgroundColor: "var(--theme-primary)" }}
          />
        </button>
      </div>
    </>
  );
}
