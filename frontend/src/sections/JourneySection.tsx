import { Suspense, lazy, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Compass, Map, Route } from "lucide-react";
import { usePerformanceTier } from "../hooks/usePerformanceTier";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useThemeAtmosphere } from "../hooks/useThemeAtmosphere";

const RoadJourneyScene = lazy(() =>
  import("../three/RoadJourneyScene").then((m) => ({ default: m.RoadJourneyScene }))
);

export function JourneySection() {
  const containerRef = useRef<HTMLElement>(null);
  const { tier } = usePerformanceTier();
  const reduced = useReducedMotion();
  const { primaryHex, secondaryHex, accentHex, mouseRef } = useThemeAtmosphere();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["-6%", "8%"]);
  const textY = useTransform(scrollYProgress, [0, 1], [30, -24]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-[640px] overflow-hidden border-t border-white/10 bg-transparent py-28"
    >
      {/* Parallax Road-Trip Photography */}
      <motion.div
        style={reduced ? undefined : { y: bgY }}
        className="pointer-events-none absolute -inset-y-14 inset-x-0 z-0"
      >
        <img
          src="/images/journey-highway.jpg"
          alt="Scenic twilight mountain highway road trip"
          loading="lazy"
          className="h-full w-full object-cover object-center opacity-55"
        />
      </motion.div>

      {/* Subtle 3D Animated Night Road Overlay */}
      {tier !== "low" && !reduced && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-72 opacity-65 mix-blend-screen">
          <Suspense fallback={null}>
            <RoadJourneyScene
              primaryColor={primaryHex}
              secondaryColor={secondaryHex}
              accentColor={accentHex}
              mouse={mouseRef}
            />
          </Suspense>
        </div>
      )}

      {/* Cinematic overlays */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-obsidian via-obsidian/70 to-obsidian/35" />
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-obsidian via-transparent to-obsidian/80" />

      <div className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          style={reduced ? undefined : { y: textY }}
          className="max-w-2xl"
        >
          <span className="section-eyebrow mb-5">
            <Route className="h-3.5 w-3.5" /> Experience the Journey
          </span>
          <h2 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            From Madhapur to{" "}
            <span className="bg-gradient-to-r from-electric-400 to-sky-200 bg-clip-text text-transparent">
              Every Horizon.
            </span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-300">
            Whether it is a sunrise drive through the Deccan hills, a family getaway, or
            an effortless city itinerary across Hyderabad, take the wheel on your own
            schedule.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="glass-panel rounded-2xl p-4">
              <Compass className="mb-2 h-5 w-5 text-electric-400" />
              <p className="font-display text-base font-bold text-white">City & Highway Ready</p>
              <p className="mt-1 text-xs text-slate-400">
                Hatchbacks for agile commutes and SUVs / MPVs for scenic highway trips.
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <Map className="mb-2 h-5 w-5 text-accent-yellow" />
              <p className="font-display text-base font-bold text-white">Travel Freely</p>
              <p className="mt-1 text-xs text-slate-400">
                Your timeline, your stops, your playlist — self-drive independence.
              </p>
            </div>
          </div>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link to="/book" className="btn-primary">
              Plan Your Trip <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/fleet" className="btn-secondary">
              Explore Vehicles
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
