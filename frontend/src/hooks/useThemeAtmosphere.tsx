import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";

export type AtmospherePreset = "auto" | "cyber" | "violet" | "emerald" | "crimson" | "solar";

export interface ThemePalette {
  id: string;
  label: string;
  bg: [number, number, number];
  primary: [number, number, number];
  secondary: [number, number, number];
  accent: [number, number, number];
}

export const SCROLL_PALETTES: ThemePalette[] = [
  {
    id: "cyber",
    label: "Electric Cobalt",
    bg: [4, 9, 24],
    primary: [14, 165, 233],    // Electric Blue
    secondary: [56, 189, 248],  // Cyan
    accent: [239, 68, 68],      // Crimson DRL hint
  },
  {
    id: "violet",
    label: "Neon Indigo",
    bg: [10, 7, 30],
    primary: [139, 92, 246],    // Violet
    secondary: [56, 189, 248],  // Electric Cyan
    accent: [236, 72, 153],     // Magenta
  },
  {
    id: "emerald",
    label: "Cyber Emerald",
    bg: [4, 18, 22],
    primary: [16, 185, 129],    // Emerald
    secondary: [6, 182, 212],   // Teal
    accent: [245, 158, 11],     // Gold glint
  },
  {
    id: "crimson",
    label: "Crimson Track",
    bg: [22, 6, 14],
    primary: [239, 68, 68],     // Racing Red
    secondary: [245, 158, 11],  // Amber Gold
    accent: [236, 72, 153],     // Neon Rose
  },
  {
    id: "solar",
    label: "Twilight Horizon",
    bg: [12, 10, 26],
    primary: [245, 158, 11],    // Sunset Gold
    secondary: [14, 165, 233],  // Electric Sky
    accent: [239, 68, 68],      // Tail Glow
  },
  {
    id: "sapphire",
    label: "Midnight Sapphire",
    bg: [4, 12, 28],
    primary: [37, 99, 235],     // Royal Blue
    secondary: [34, 211, 238],  // Ice Cyan
    accent: [129, 140, 248],    // Soft Indigo
  },
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpRGB(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t)),
  ];
}

function toHex([r, g, b]: [number, number, number]) {
  return (
    "#" +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0"))
      .join("")
  );
}

interface AtmosphereContextValue {
  preset: AtmospherePreset;
  setPreset: (p: AtmospherePreset) => void;
  activeLabel: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollVelocityRef: React.MutableRefObject<number>;
}

const AtmosphereContext = createContext<AtmosphereContextValue | null>(null);

export function AtmosphereProvider({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const [preset, setPreset] = useState<AtmospherePreset>("auto");
  const [activeInfo, setActiveInfo] = useState({
    label: SCROLL_PALETTES[0].label,
    primaryHex: toHex(SCROLL_PALETTES[0].primary),
    secondaryHex: toHex(SCROLL_PALETTES[0].secondary),
    accentHex: toHex(SCROLL_PALETTES[0].accent),
  });

  const scrollProgressRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const targetMouseRef = useRef({ x: 0, y: 0 });
  const scrollVelocityRef = useRef(0);
  const presetRef = useRef<AtmospherePreset>("auto");
  const lastLabelRef = useRef(SCROLL_PALETTES[0].label);

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    const root = document.documentElement;
    let rafId = 0;
    let lastScrollY = window.scrollY;
    let currentBg: [number, number, number] = [...SCROLL_PALETTES[0].bg];
    let currentPrimary: [number, number, number] = [...SCROLL_PALETTES[0].primary];
    let currentSecondary: [number, number, number] = [...SCROLL_PALETTES[0].secondary];
    let currentAccent: [number, number, number] = [...SCROLL_PALETTES[0].accent];
    let smoothProgress = 0;
    let smoothVel = 0;
    let lastUiSync = 0;

    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetMouseRef.current = { x: nx, y: ny };
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const nx = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
        const ny = (e.touches[0].clientY / window.innerHeight) * 2 - 1;
        targetMouseRef.current = { x: nx, y: ny };
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    const tick = (now: number) => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const rawScrollY = window.scrollY;
      const targetProgress = Math.max(0, Math.min(1, rawScrollY / maxScroll));
      const rawVel = (rawScrollY - lastScrollY) * 0.12;
      lastScrollY = rawScrollY;

      smoothProgress = lerp(smoothProgress, targetProgress, 0.08);
      smoothVel = lerp(smoothVel, rawVel, 0.15);
      scrollProgressRef.current = smoothProgress;
      scrollVelocityRef.current = smoothVel;

      // Smooth pointer coordinates
      mouseRef.current.x = lerp(mouseRef.current.x, targetMouseRef.current.x, 0.08);
      mouseRef.current.y = lerp(mouseRef.current.y, targetMouseRef.current.y, 0.08);

      // Compute target palette
      let targetBg: [number, number, number];
      let targetPrimary: [number, number, number];
      let targetSecondary: [number, number, number];
      let targetAccent: [number, number, number];
      let label: string;

      const activePreset = presetRef.current;
      if (activePreset === "auto") {
        // Blend between scroll palettes + subtle mouse hue nudge
        const mouseShift = reduced ? 0 : mouseRef.current.x * 0.16;
        const scaled = Math.max(
          0,
          Math.min(
            SCROLL_PALETTES.length - 1.001,
            (smoothProgress + mouseShift) * (SCROLL_PALETTES.length - 1)
          )
        );
        const idxA = Math.floor(scaled);
        const idxB = Math.min(SCROLL_PALETTES.length - 1, idxA + 1);
        const frac = scaled - idxA;
        const pA = SCROLL_PALETTES[idxA];
        const pB = SCROLL_PALETTES[idxB];

        targetBg = lerpRGB(pA.bg, pB.bg, frac);
        targetPrimary = lerpRGB(pA.primary, pB.primary, frac);
        targetSecondary = lerpRGB(pA.secondary, pB.secondary, frac);
        targetAccent = lerpRGB(pA.accent, pB.accent, frac);
        label = frac < 0.5 ? pA.label : pB.label;
      } else {
        const chosen =
          SCROLL_PALETTES.find((p) => p.id === activePreset) || SCROLL_PALETTES[0];
        targetBg = chosen.bg;
        targetPrimary = chosen.primary;
        targetSecondary = chosen.secondary;
        targetAccent = chosen.accent;
        label = chosen.label;
      }

      const blendRate = reduced ? 0.25 : 0.065;
      currentBg = lerpRGB(currentBg, targetBg, blendRate);
      currentPrimary = lerpRGB(currentPrimary, targetPrimary, blendRate);
      currentSecondary = lerpRGB(currentSecondary, targetSecondary, blendRate);
      currentAccent = lerpRGB(currentAccent, targetAccent, blendRate);

      // Push live CSS vars to :root without React re-render
      root.style.setProperty("--theme-bg", `rgb(${currentBg.join(", ")})`);
      root.style.setProperty("--theme-primary-rgb", currentPrimary.join(", "));
      root.style.setProperty("--theme-secondary-rgb", currentSecondary.join(", "));
      root.style.setProperty("--theme-accent-rgb", currentAccent.join(", "));
      root.style.setProperty("--theme-primary", `rgb(${currentPrimary.join(", ")})`);
      root.style.setProperty("--theme-secondary", `rgb(${currentSecondary.join(", ")})`);
      root.style.setProperty("--theme-accent", `rgb(${currentAccent.join(", ")})`);
      root.style.setProperty("--scroll-progress", smoothProgress.toFixed(4));
      root.style.setProperty("--mouse-x", mouseRef.current.x.toFixed(4));
      root.style.setProperty("--mouse-y", mouseRef.current.y.toFixed(4));
      root.style.setProperty(
        "--mouse-px",
        `${((mouseRef.current.x + 1) * 50).toFixed(2)}%`
      );
      root.style.setProperty(
        "--mouse-py",
        `${((mouseRef.current.y + 1) * 50).toFixed(2)}%`
      );
      root.style.setProperty(
        "--scroll-energy",
        Math.min(1, Math.abs(smoothVel) * 0.25).toFixed(3)
      );

      // Sync React state sparingly (~4fps max or on label change) for 3D scene tinting & HUD
      if (now - lastUiSync > 240 || lastLabelRef.current !== label) {
        lastUiSync = now;
        lastLabelRef.current = label;
        setActiveInfo({
          label,
          primaryHex: toHex(currentPrimary),
          secondaryHex: toHex(currentSecondary),
          accentHex: toHex(currentAccent),
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [reduced]);

  const value = useMemo(
    () => ({
      preset,
      setPreset,
      activeLabel: activeInfo.label,
      primaryHex: activeInfo.primaryHex,
      secondaryHex: activeInfo.secondaryHex,
      accentHex: activeInfo.accentHex,
      scrollProgressRef,
      mouseRef,
      scrollVelocityRef,
    }),
    [preset, activeInfo]
  );

  return (
    <AtmosphereContext.Provider value={value}>{children}</AtmosphereContext.Provider>
  );
}

export function useThemeAtmosphere() {
  const ctx = useContext(AtmosphereContext);
  if (!ctx) throw new Error("useThemeAtmosphere must be used inside AtmosphereProvider");
  return ctx;
}
