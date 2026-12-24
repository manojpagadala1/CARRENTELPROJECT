import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

export function CursorGlow() {
  const reduced = useReducedMotion();
  const auraRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;
    setEnabled(true);

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;
    let hovered = false;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const el = e.target as HTMLElement | null;
      hovered = Boolean(
        el?.closest("a, button, input, select, textarea, [role='button']")
      );
    };

    const tick = () => {
      ringX += (targetX - ringX) * 0.14;
      ringY += (targetY - ringY) * 0.14;

      if (auraRef.current) {
        auraRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        const scale = hovered ? 1.55 : 1;
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale})`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [reduced]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {/* Large chromatic ambient spotlight */}
      <div
        ref={auraRef}
        className="absolute left-0 top-0 h-[460px] w-[460px] rounded-full opacity-80"
        style={{
          background:
            "radial-gradient(circle, rgba(var(--theme-primary-rgb, 14,165,233), 0.18) 0%, rgba(var(--theme-secondary-rgb, 56,189,248), 0.08) 38%, rgba(var(--theme-accent-rgb, 239,68,68), 0.04) 60%, transparent 76%)",
        }}
      />
      {/* Trailing neon ring */}
      <div
        ref={ringRef}
        className="absolute left-0 top-0 h-9 w-9 rounded-full border transition-transform duration-150"
        style={{
          borderColor: "rgba(var(--theme-secondary-rgb, 56,189,248), 0.55)",
          boxShadow: "0 0 16px rgba(var(--theme-primary-rgb, 14,165,233), 0.45)",
        }}
      />
      {/* Crisp center dot */}
      <div
        ref={dotRef}
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full"
        style={{
          backgroundColor: "var(--theme-secondary)",
          boxShadow: "0 0 10px var(--theme-secondary)",
        }}
      />
    </div>
  );
}
