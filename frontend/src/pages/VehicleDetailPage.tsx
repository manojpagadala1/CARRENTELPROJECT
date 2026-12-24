import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Box,
  Briefcase,
  CalendarCheck,
  Check,
  Fuel,
  Gauge,
  Image as ImageIcon,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  Snowflake,
  Users,
} from "lucide-react";
import { fetchVehicleBySlug } from "../services/api";
import type { Vehicle } from "../types";
import { AVAILABILITY_META, buildWhatsAppUrl } from "../utils/constants";
import { formatINR } from "../utils/pricing";
import { useThemeAtmosphere } from "../hooks/useThemeAtmosphere";
import { ShowroomPhoto3D } from "../components/ShowroomPhoto3D";

export function VehicleDetailPage() {
  const { slug = "" } = useParams();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"3d" | "photo">("3d");
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const { primaryHex, secondaryHex, accentHex } = useThemeAtmosphere();

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchVehicleBySlug(slug)
      .then((data) => setVehicle(data))
      .catch((err: any) => setError(err?.message || "Vehicle not found."))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-obsidian text-sm text-slate-400">
        Loading vehicle specifications...
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 bg-obsidian px-4 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Vehicle Not Found</h1>
        <p className="text-sm text-slate-400">{error}</p>
        <Link to="/fleet" className="btn-primary !py-2.5 !text-xs">
          Back to Fleet
        </Link>
      </div>
    );
  }

  const status = AVAILABILITY_META[vehicle.availability_status] || AVAILABILITY_META.available;

  return (
    <div className="min-h-screen bg-transparent py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/fleet"
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-400 hover:text-electric-400"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Fleet
        </Link>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Interactive Stage */}
          <div className="glass-panel relative overflow-hidden rounded-3xl border border-white/15 bg-obsidian lg:col-span-7">
            <div className="relative h-[380px] sm:h-[480px]">
              {viewMode === "3d" ? (
                <ShowroomPhoto3D
                  vehicle={vehicle}
                  autoRotate={autoRotate}
                  resetSignal={resetSignal}
                  themePrimary={primaryHex}
                  themeSecondary={secondaryHex}
                  themeAccent={accentHex}
                />
              ) : (
                <img
                  src={vehicle.image_url || "/images/hyundai-creta.jpg"}
                  alt={vehicle.name}
                  className="h-full w-full object-cover"
                />
              )}

              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5 rounded-full border border-white/15 bg-obsidian/80 p-1 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => setViewMode("3d")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      viewMode === "3d" ? "bg-electric-500 text-white" : "text-slate-300"
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" /> 360° 3D View
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("photo")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      viewMode === "photo" ? "bg-electric-500 text-white" : "text-slate-300"
                    }`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" /> Photo
                  </button>
                </div>

                {viewMode === "3d" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAutoRotate((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-obsidian/80 px-3 py-1.5 text-xs text-slate-200 backdrop-blur-md"
                    >
                      {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {autoRotate ? "Pause" : "Spin"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetSignal((n) => n + 1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-obsidian/80 text-slate-200 backdrop-blur-md"
                      title="Reset view"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Vehicle Details */}
          <div className="glass-panel flex flex-col justify-between rounded-3xl p-7 lg:col-span-5">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-electric-400/30 bg-electric-500/10 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-electric-400">
                  {vehicle.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${status.badgeClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
                  {status.label}
                </span>
              </div>

              <h1 className="font-display text-4xl font-extrabold text-white">
                {vehicle.name}
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                {vehicle.brand} • {vehicle.color_name}
              </p>

              <div className="mt-5 flex items-baseline gap-2 border-b border-white/10 pb-5">
                <span className="font-display text-4xl font-extrabold text-electric-400">
                  {formatINR(vehicle.daily_price)}
                </span>
                <span className="text-sm text-slate-400">/ day</span>
                {vehicle.is_sample_price && (
                  <span className="ml-auto rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300">
                    Editable Sample Price
                  </span>
                )}
              </div>

              <p className="mt-5 text-sm leading-relaxed text-slate-300">
                {vehicle.description}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                {[
                  { icon: Gauge, label: "Transmission", value: vehicle.transmission },
                  { icon: Fuel, label: "Fuel Type", value: vehicle.fuel_type },
                  { icon: Users, label: "Capacity", value: `${vehicle.seating_capacity} Seats` },
                  { icon: Snowflake, label: "AC", value: vehicle.air_conditioning },
                  { icon: Briefcase, label: "Luggage", value: vehicle.luggage_capacity },
                  { icon: Box, label: "3D Mode", value: vehicle.model_3d_url ? "Custom GLB" : "Studio 3D" },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <s.icon className="mb-1 h-4 w-4 text-electric-400" />
                    <p className="text-[10px] uppercase text-slate-500">{s.label}</p>
                    <p className="font-semibold text-white">{s.value}</p>
                  </div>
                ))}
              </div>

              {vehicle.features.length > 0 && (
                <div className="mt-6">
                  <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Key Features
                  </h2>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {vehicle.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2 text-xs text-slate-200">
                        <Check className="h-3.5 w-3.5 text-electric-400" /> {feat}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-8 space-y-3">
              <Link to={`/book?vehicle=${vehicle.slug}`} className="btn-primary w-full">
                <CalendarCheck className="h-4 w-4" /> Book {vehicle.name}
              </Link>
              <a
                href={buildWhatsAppUrl(
                  `Hi TN Self Drives, I'd like to check availability for the ${vehicle.name}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary w-full !border-emerald-400/35 !text-emerald-300 hover:!bg-emerald-500/15"
              >
                <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
