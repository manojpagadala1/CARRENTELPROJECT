import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ZoomIn, ZoomOut } from "lucide-react";
import type { Vehicle } from "../types";
import { useReducedMotion } from "../hooks/useReducedMotion";

const GLBAssetViewer = lazy(() =>
  import("../three/GLBShowroomCanvas").then((m) => ({ default: m.GLBShowroomCanvas }))
);

interface ShowroomPhoto3DProps {
  vehicle: Vehicle;
  autoRotate: boolean;
  resetSignal: number;
  overrideColor?: string;
  themePrimary?: string;
  themeSecondary?: string;
  themeAccent?: string;
}

export function ShowroomPhoto3D({
  vehicle,
  autoRotate,
  resetSignal,
  overrideColor,
  themePrimary = "#0ea5e9",
  themeSecondary = "#38bdf8",
  themeAccent = "#ef4444",
}: ShowroomPhoto3DProps) {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const [rot, setRot] = useState({ x: 2, y: -8 });
  const [zoom, setZoom] = useState(1);
  const [glare, setGlare] = useState({ x: 50, y: 38 });
  const [isDragging, setIsDragging] = useState(false);

  const rimColor = overrideColor || themePrimary;

  // Reset view when vehicle changes or reset clicked
  useEffect(() => {
    setRot({ x: 2, y: -8 });
    setZoom(1);
  }, [resetSignal, vehicle.slug]);

  // Smooth gentle 3D sway when autoRotate is enabled and user isn't dragging
  useEffect(() => {
    if (!autoRotate || reduced) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (!draggingRef.current) {
        const t = (now - start) * 0.001;
        setRot({
          x: 2.5 + Math.sin(t * 0.75) * 4.5,
          y: Math.sin(t * 0.55) * 14,
        });
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [autoRotate, reduced]);

  // If admin explicitly supplied a real .glb 3D model URL, render the GLB canvas
  if (vehicle.model_3d_url && vehicle.model_3d_url.trim()) {
    return (
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-navy-950/60 text-xs text-slate-400">
            Loading custom 3D GLB model...
          </div>
        }
      >
        <GLBAssetViewer
          modelUrl={vehicle.model_3d_url}
          autoRotate={autoRotate && !reduced}
          resetSignal={resetSignal}
          ringColor={rimColor}
        />
      </Suspense>
    );
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    setIsDragging(true);
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (rect) {
      setGlare({
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
      });
    }
    if (!draggingRef.current) return;
    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    setRot((prev) => ({
      x: Math.max(-18, Math.min(18, prev.x - dy * 0.2)),
      y: Math.max(-28, Math.min(28, prev.y + dx * 0.28)),
    }));
  };

  const onPointerUp = () => {
    draggingRef.current = false;
    setIsDragging(false);
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    setZoom((z) => Math.max(0.92, Math.min(1.45, z - e.deltaY * 0.0008)));
  };

  return (
    <div
      ref={stageRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      className={`relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden p-5 sm:p-8 ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
      style={{ perspective: "1300px" }}
    >
      {/* Dynamic Studio Ambient Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 72% 58% at 50% 48%, ${rimColor}38 0%, ${themeSecondary}18 38%, rgba(4,7,15,0.65) 85%)`,
        }}
      />

      {/* Glowing Turntable Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 h-24 w-[82%] rounded-[100%] border opacity-70"
        style={{
          borderColor: `${rimColor}88`,
          boxShadow: `0 0 48px ${rimColor}66, inset 0 0 36px ${themeSecondary}33`,
          transform: `rotateX(75deg) rotateZ(${rot.y * 0.6}deg)`,
        }}
      />

      {/* Interactive 3D Framed Real Car Photograph */}
      <motion.div
        key={vehicle.slug}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[680px]"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg) scale(${zoom})`,
          transition: isDragging ? "none" : "transform 160ms ease-out",
        }}
      >
        <div
          className="relative aspect-[16/9.5] w-full overflow-hidden rounded-3xl border border-white/20 bg-navy-950"
          style={{
            boxShadow: `0 34px 85px -18px rgba(0,0,0,0.9), 0 0 55px -14px ${rimColor}80`,
          }}
        >
          <img
            src={vehicle.image_url || "/images/hyundai-creta.jpg"}
            alt={vehicle.name}
            draggable={false}
            className="h-full w-full object-cover object-center"
          />

          {/* Selected Finish Rim Tint Overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-colors duration-500"
            style={{
              background: overrideColor
                ? `linear-gradient(125deg, ${overrideColor}42 0%, transparent 48%, ${overrideColor}2e 100%)`
                : `linear-gradient(135deg, ${themeSecondary}22 0%, transparent 50%, ${themeAccent}22 100%)`,
              mixBlendMode: "screen",
            }}
          />

          {/* Mouse-Tracking Specular Studio Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(340px circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.22), transparent 62%)`,
            }}
          />
        </div>

        {/* Glossy Floor Mirror Reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-2 h-12 w-full overflow-hidden rounded-b-3xl opacity-25 blur-[2px]"
          style={{
            transform: "scaleY(-1)",
            maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 90%)",
            WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 90%)",
          }}
        >
          <img
            src={vehicle.image_url || "/images/hyundai-creta.jpg"}
            alt=""
            draggable={false}
            className="h-40 w-full object-cover object-bottom"
          />
        </div>
      </motion.div>

      {/* Drag hint + Zoom buttons */}
      <div className="pointer-events-auto absolute right-4 top-4 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setZoom((z) => Math.min(1.45, +(z + 0.12).toFixed(2)));
          }}
          aria-label="Zoom in"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-obsidian/70 text-slate-200 backdrop-blur-md hover:border-white/40 hover:text-white"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setZoom((z) => Math.max(0.92, +(z - 0.12).toFixed(2)));
          }}
          aria-label="Zoom out"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-obsidian/70 text-slate-200 backdrop-blur-md hover:border-white/40 hover:text-white"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
      </div>

      <span className="pointer-events-none absolute left-1/2 top-4 z-20 hidden -translate-x-1/2 rounded-full border border-white/10 bg-obsidian/55 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-300 backdrop-blur-md sm:block">
        Drag to Tilt • Scroll to Zoom
      </span>
    </div>
  );
}
