import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Box,
  CalendarCheck,
  Fuel,
  Gauge,
  Image as ImageIcon,
  Pause,
  Play,
  RotateCcw,
  Snowflake,
  Users,
} from "lucide-react";
import type { Vehicle } from "../types";
import { AVAILABILITY_META } from "../utils/constants";
import { formatINR } from "../utils/pricing";
import { useThemeAtmosphere } from "../hooks/useThemeAtmosphere";
import { ShowroomPhoto3D } from "../components/ShowroomPhoto3D";

interface ShowroomSectionProps {
  vehicles: Vehicle[];
  loading: boolean;
  onViewDetails: (vehicle: Vehicle) => void;
}

const FINISH_SWATCHES = [
  { name: "Factory", value: "" },
  { name: "Electric Blue", value: "#1d4ed8" },
  { name: "Midnight Navy", value: "#0f2552" },
  { name: "Pearl White", value: "#e8edf5" },
  { name: "Crimson Red", value: "#dc2626" },
  { name: "Obsidian", value: "#111827" },
];

export function ShowroomSection({
  vehicles,
  loading,
  onViewDetails,
}: ShowroomSectionProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [viewMode, setViewMode] = useState<"3d" | "photo">("3d");
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const [overrideColor, setOverrideColor] = useState("");
  const { primaryHex, secondaryHex, accentHex } = useThemeAtmosphere();

  useEffect(() => {
    if (vehicles.length > 0 && !vehicles.some((v) => v.slug === selectedSlug)) {
      setSelectedSlug(vehicles[0].slug);
    }
  }, [vehicles, selectedSlug]);

  const activeVehicle = vehicles.find((v) => v.slug === selectedSlug) || vehicles[0];

  const handleSelect = (slug: string) => {
    setSelectedSlug(slug);
    setOverrideColor("");
    setResetSignal((n) => n + 1);
  };

  return (
    <section
      id="showroom"
      className="relative overflow-hidden border-t border-white/10 bg-transparent py-24"
    >
      {/* Background subtle grid */}
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern bg-[size:56px_56px] opacity-30" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-80 w-[700px] -translate-x-1/2 rounded-full bg-electric-500/10 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="section-eyebrow mb-4">
              <Box className="h-3.5 w-3.5" /> Interactive 3D Showroom
            </span>
            <h2 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Inspect Every Angle in{" "}
              <span className="theme-gradient-text">360°</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm text-slate-400 sm:text-base">
              Drag to orbit, scroll to zoom, preview finishes, and switch between live 3D
              studio inspection and high-resolution automotive photography.
            </p>
          </div>

          {/* Vehicle Selector Pills */}
          <div className="flex flex-wrap gap-2">
            {vehicles.map((v) => {
              const active = activeVehicle?.slug === v.slug;
              return (
                <button
                  key={v.slug}
                  type="button"
                  onClick={() => handleSelect(v.slug)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    active
                      ? "bg-gradient-to-r from-electric-600 to-electric-400 text-white shadow-glow-sm"
                      : "border border-white/15 bg-white/5 text-slate-300 hover:border-electric-400/50 hover:text-white"
                  }`}
                >
                  {v.name}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="glass-panel flex h-[480px] items-center justify-center rounded-3xl text-sm text-slate-400">
            Loading showroom vehicles...
          </div>
        ) : !activeVehicle ? (
          <div className="glass-panel flex h-[320px] items-center justify-center rounded-3xl text-sm text-slate-400">
            No vehicles are currently available. Please check back shortly.
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* 3D / Photo Stage */}
            <div className="glass-panel relative overflow-hidden rounded-3xl border border-white/15 bg-black/30 lg:col-span-8">
              <div className="relative h-[400px] w-full sm:h-[480px]">
                {viewMode === "3d" ? (
                  <ShowroomPhoto3D
                    vehicle={activeVehicle}
                    autoRotate={autoRotate}
                    resetSignal={resetSignal}
                    overrideColor={overrideColor || undefined}
                    themePrimary={primaryHex}
                    themeSecondary={secondaryHex}
                    themeAccent={accentHex}
                  />
                ) : (
                  <motion.img
                    key={activeVehicle.slug}
                    initial={{ opacity: 0.4, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    src={activeVehicle.image_url || "/images/hyundai-creta.jpg"}
                    alt={activeVehicle.name}
                    className="h-full w-full object-cover"
                  />
                )}

                {/* Top Floating Badge */}
                <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-white/15 bg-obsidian/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white backdrop-blur-md">
                    {activeVehicle.category}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md ${
                      (
                        AVAILABILITY_META[activeVehicle.availability_status] ||
                        AVAILABILITY_META.available
                      ).badgeClass
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        (
                          AVAILABILITY_META[activeVehicle.availability_status] ||
                          AVAILABILITY_META.available
                        ).dotClass
                      }`}
                    />
                    {
                      (
                        AVAILABILITY_META[activeVehicle.availability_status] ||
                        AVAILABILITY_META.available
                      ).label
                    }
                  </span>
                </div>

                {/* Bottom Controls */}
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 rounded-full border border-white/15 bg-obsidian/75 p-1 backdrop-blur-md">
                    <button
                      type="button"
                      onClick={() => setViewMode("3d")}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        viewMode === "3d"
                          ? "bg-electric-500 text-white"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      <Box className="h-3.5 w-3.5" /> 3D Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("photo")}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        viewMode === "photo"
                          ? "bg-electric-500 text-white"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      <ImageIcon className="h-3.5 w-3.5" /> Studio Photo
                    </button>
                  </div>

                  {viewMode === "3d" && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAutoRotate((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-obsidian/75 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md hover:border-electric-400/60 hover:text-white"
                      >
                        {autoRotate ? (
                          <>
                            <Pause className="h-3.5 w-3.5 text-electric-400" /> Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5 text-electric-400" /> Spin
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetSignal((n) => n + 1)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-obsidian/75 text-slate-200 backdrop-blur-md hover:border-electric-400/60 hover:text-electric-400"
                        title="Reset 3D camera"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Finish Swatches Footer */}
              {viewMode === "3d" && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-navy-950/75 px-5 py-3">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-slate-400">
                    Preview Paint Finish
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {FINISH_SWATCHES.map((swatch) => {
                      const active = overrideColor === swatch.value;
                      return (
                        <button
                          key={swatch.name}
                          type="button"
                          onClick={() => setOverrideColor(swatch.value)}
                          title={swatch.name}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium transition ${
                            active
                              ? "border-electric-400 bg-electric-500/15 text-white"
                              : "border-white/10 bg-white/5 text-slate-300 hover:border-white/30"
                          }`}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-white/40"
                            style={{
                              backgroundColor: swatch.value || activeVehicle.color_hex,
                            }}
                          />
                          {swatch.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Floating Spec Card Panel */}
            <motion.div
              key={activeVehicle.slug}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="glass-panel flex flex-col justify-between rounded-3xl p-6 lg:col-span-4"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-electric-400">
                  {activeVehicle.brand}
                </p>
                <h3 className="mt-1 font-display text-3xl font-bold text-white">
                  {activeVehicle.name}
                </h3>

                <div className="mt-4 flex items-baseline gap-2 border-b border-white/10 pb-5">
                  <span className="font-display text-4xl font-extrabold text-white">
                    {formatINR(activeVehicle.daily_price)}
                  </span>
                  <span className="text-sm text-slate-400">/ day</span>
                  {activeVehicle.is_sample_price && (
                    <span className="ml-auto rounded-full border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                      Sample Rate
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  {activeVehicle.description}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <Gauge className="mb-1 h-4 w-4 text-electric-400" />
                    <p className="text-[10px] uppercase text-slate-500">Transmission</p>
                    <p className="font-semibold text-white">{activeVehicle.transmission}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <Fuel className="mb-1 h-4 w-4 text-electric-400" />
                    <p className="text-[10px] uppercase text-slate-500">Fuel</p>
                    <p className="font-semibold text-white">{activeVehicle.fuel_type}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <Users className="mb-1 h-4 w-4 text-electric-400" />
                    <p className="text-[10px] uppercase text-slate-500">Seating</p>
                    <p className="font-semibold text-white">
                      {activeVehicle.seating_capacity} Seats
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <Snowflake className="mb-1 h-4 w-4 text-electric-400" />
                    <p className="text-[10px] uppercase text-slate-500">Climate</p>
                    <p className="truncate font-semibold text-white" title={activeVehicle.air_conditioning}>
                      AC Equipped
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <Link
                  to={`/book?vehicle=${activeVehicle.slug}`}
                  className="btn-primary w-full"
                >
                  <CalendarCheck className="h-4 w-4" /> Book {activeVehicle.name}
                </Link>
                <button
                  type="button"
                  onClick={() => onViewDetails(activeVehicle)}
                  className="btn-secondary w-full"
                >
                  Full Specifications <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}
