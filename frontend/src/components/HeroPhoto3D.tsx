import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useThemeAtmosphere } from "../hooks/useThemeAtmosphere";
import { useReducedMotion } from "../hooks/useReducedMotion";

export interface HeroSlide {
  name: string;
  category: string;
  image: string;
  subtitle: string;
}

const DEFAULT_SLIDES: HeroSlide[] = [
  {
    name: "Hyundai Creta",
    category: "SUV",
    image: "/images/hyundai-creta.jpg",
    subtitle: "Midnight Blue • Automatic",
  },
  {
    name: "Toyota Innova",
    category: "Family Car",
    image: "/images/toyota-innova.jpg",
    subtitle: "Pearl White • 7-Seater",
  },
  {
    name: "Maruti Suzuki Baleno",
    category: "Hatchback",
    image: "/images/maruti-baleno.jpg",
    subtitle: "Electric Blue • Premium",
  },
  {
    name: "Maruti Suzuki Swift",
    category: "Hatchback",
    image: "/images/maruti-swift.jpg",
    subtitle: "Racing Red • Sporty",
  },
];

export function HeroPhoto3D() {
  const { mouseRef, scrollProgressRef, primaryHex, secondaryHex, accentHex } =
    useThemeAtmosphere();
  const reduced = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, tx: 0, ty: 0, sc: 1 });

  // Gentle auto-advance showcase
  useEffect(() => {
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % DEFAULT_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  // Smooth mouse + scroll driven 3D perspective transforms
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const tick = () => {
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const sp = Math.min(1, scrollProgressRef.current * 4.5);
      setTilt({
        rx: -my * 8.5 + sp * 4,
        ry: mx * 11.5 - sp * 3,
        tx: mx * 18,
        ty: my * 10 - sp * 28,
        sc: 1 + sp * 0.08,
      });
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [mouseRef, scrollProgressRef, reduced]);

  const active = DEFAULT_SLIDES[idx];

  const prev = () => setIdx((i) => (i - 1 + DEFAULT_SLIDES.length) % DEFAULT_SLIDES.length);
  const next = () => setIdx((i) => (i + 1) % DEFAULT_SLIDES.length);

  return (
    <div
      className="relative flex w-full flex-col items-center justify-center"
      style={{ perspective: "1300px" }}
    >
      {/* Ambient pulsing floor halo beneath the 3D car photo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 h-44 w-[88%] rounded-[100%] blur-3xl opacity-55 transition-colors duration-700"
        style={{
          background: `radial-gradient(ellipse at center, ${primaryHex}99 0%, ${secondaryHex}44 45%, transparent 75%)`,
          transform: "rotateX(76deg)",
        }}
      />

      {/* Rotating Neon Studio Ring Behind the Car */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 mx-auto h-[340px] w-[340px] -translate-y-1/2 rounded-full opacity-45 sm:h-[440px] sm:w-[440px]"
        style={{
          border: `1.5px solid ${secondaryHex}88`,
          boxShadow: `0 0 60px ${primaryHex}55, inset 0 0 60px ${accentHex}33`,
          transform: `translateY(-50%) rotateX(${52 + tilt.rx * 0.4}deg) rotateY(${tilt.ry * 0.8}deg)`,
        }}
      />

      {/* Floating 3D Real Car Photo Stage */}
      <div
        className="relative w-full max-w-2xl will-change-transform"
        style={{
          transformStyle: "preserve-3d",
          transform: `translate3d(${tilt.tx}px, ${tilt.ty}px, 0) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.sc})`,
          transition: reduced ? "none" : "transform 60ms linear",
        }}
      >
        <div
          className="relative aspect-[16/10] w-full overflow-hidden rounded-[2rem] border border-white/20 bg-navy-950/80 shadow-[0_40px_110px_-20px_rgba(0,0,0,0.85)]"
          style={{
            boxShadow: `0 38px 95px -20px rgba(0,0,0,0.9), 0 0 55px -12px ${primaryHex}66`,
          }}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={active.image}
              src={active.image}
              alt={`${active.name} — TN Self Drives`}
              initial={{ opacity: 0, scale: 1.07 }}
              animate={{ opacity: 1, scale: 1.01 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full object-cover object-center"
            />
          </AnimatePresence>

          {/* Subtle Studio Rim Glow Overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `linear-gradient(135deg, ${secondaryHex}22 0%, transparent 40%, transparent 65%, ${accentHex}28 100%)`,
            }}
          />

          {/* Mouse-Following Specular Glass Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              background:
                "radial-gradient(380px circle at var(--mouse-px, 50%) var(--mouse-py, 40%), rgba(255,255,255,0.16), transparent 62%)",
            }}
          />

          {/* Floating Bottom Gradient + Info Label */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#030712]/90 via-[#030712]/35 to-transparent p-5 sm:p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <span
                  className="inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] backdrop-blur-md"
                  style={{
                    borderColor: `${secondaryHex}66`,
                    backgroundColor: `${primaryHex}28`,
                    color: secondaryHex,
                  }}
                >
                  {active.category}
                </span>
                <p className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
                  {active.name}
                </p>
                <p className="text-xs text-slate-300">{active.subtitle}</p>
              </div>
              <span className="hidden rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[10px] font-medium uppercase tracking-widest text-slate-300 backdrop-blur-md sm:inline-block">
                3D Photo Studio
              </span>
            </div>
          </div>
        </div>

        {/* Mirror Floor Reflection Beneath Real Car Card */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-2 h-14 w-full overflow-hidden rounded-b-3xl opacity-25 blur-[2px]"
          style={{
            transform: "scaleY(-1)",
            maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 90%)",
            WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.85), transparent 90%)",
          }}
        >
          <img
            src={active.image}
            alt=""
            className="h-44 w-full object-cover object-bottom"
          />
        </div>
      </div>

      {/* Controls: Prev / Dots / Next */}
      <div className="relative z-20 mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous vehicle photo"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-navy-950/75 text-slate-200 backdrop-blur-md transition hover:border-white/40 hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-navy-950/75 px-3 py-2 backdrop-blur-md">
          {DEFAULT_SLIDES.map((s, i) => {
            const isCurrent = i === idx;
            return (
              <button
                key={s.name}
                type="button"
                onClick={() => setIdx(i)}
                aria-label={`Show ${s.name}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  isCurrent ? "w-7" : "w-2 bg-white/30 hover:bg-white/60"
                }`}
                style={isCurrent ? { backgroundColor: secondaryHex } : undefined}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Next vehicle photo"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-navy-950/75 text-slate-200 backdrop-blur-md transition hover:border-white/40 hover:text-white"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
