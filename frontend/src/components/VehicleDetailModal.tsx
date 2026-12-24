import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Box,
  Briefcase,
  Check,
  ExternalLink,
  Fuel,
  Gauge,
  Image as ImageIcon,
  RotateCcw,
  Snowflake,
  Users,
  X,
} from "lucide-react";
import type { Vehicle } from "../types";
import { AVAILABILITY_META } from "../utils/constants";
import { formatINR } from "../utils/pricing";
import { useThemeAtmosphere } from "../hooks/useThemeAtmosphere";
import { ShowroomPhoto3D } from "./ShowroomPhoto3D";

interface VehicleDetailModalProps {
  vehicle: Vehicle | null;
  onClose: () => void;
}

export function VehicleDetailModal({ vehicle, onClose }: VehicleDetailModalProps) {
  const [viewMode, setViewMode] = useState<"photo" | "3d">("photo");
  const [resetSignal, setResetSignal] = useState(0);
  const { primaryHex, secondaryHex, accentHex } = useThemeAtmosphere();

  if (!vehicle) return null;
  const status = AVAILABILITY_META[vehicle.availability_status] || AVAILABILITY_META.available;

  return (
    <AnimatePresence>
      <motion.div
        key="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-md"
      >
        <motion.div
          key="modal-panel"
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="glass-panel relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/15 bg-navy-950/95"
        >
          <button
            type="button"
            aria-label="Close vehicle details"
            onClick={onClose}
            className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-obsidian/80 text-slate-200 backdrop-blur-md transition hover:border-electric-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Media Stage */}
          <div className="relative h-64 w-full overflow-hidden bg-obsidian sm:h-80 md:h-96">
            {viewMode === "3d" ? (
              <ShowroomPhoto3D
                vehicle={vehicle}
                autoRotate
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

            <div className="absolute bottom-4 left-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewMode("photo")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md transition ${
                  viewMode === "photo"
                    ? "bg-electric-500 text-white"
                    : "border border-white/20 bg-obsidian/65 text-slate-200 hover:text-white"
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" /> Photo
              </button>
              <button
                type="button"
                onClick={() => setViewMode("3d")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md transition ${
                  viewMode === "3d"
                    ? "bg-electric-500 text-white"
                    : "border border-white/20 bg-obsidian/65 text-slate-200 hover:text-white"
                }`}
              >
                <Box className="h-3.5 w-3.5" /> 360° 3D View
              </button>
              {viewMode === "3d" && (
                <button
                  type="button"
                  onClick={() => setResetSignal((n) => n + 1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-obsidian/65 text-slate-200 backdrop-blur-md hover:text-electric-400"
                  title="Reset camera"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Info Body */}
          <div className="p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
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
                <h2 className="font-display text-3xl font-bold text-white">{vehicle.name}</h2>
                <p className="text-sm text-slate-400">
                  {vehicle.brand} • {vehicle.color_name}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-[10px] uppercase tracking-widest text-slate-400">
                  {vehicle.is_sample_price ? "Editable Sample Price" : "Daily Rate"}
                </p>
                <p className="font-display text-3xl font-extrabold text-electric-400">
                  {formatINR(vehicle.daily_price)}
                  <span className="ml-1 text-sm font-normal text-slate-400">/day</span>
                </p>
              </div>
            </div>

            <p className="mb-6 text-sm leading-relaxed text-slate-300">{vehicle.description}</p>

            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { icon: Gauge, label: "Transmission", value: vehicle.transmission },
                { icon: Fuel, label: "Fuel Type", value: vehicle.fuel_type },
                { icon: Users, label: "Seating", value: `${vehicle.seating_capacity} Passengers` },
                { icon: Snowflake, label: "Air Conditioning", value: vehicle.air_conditioning },
                { icon: Briefcase, label: "Luggage", value: vehicle.luggage_capacity },
                { icon: Box, label: "3D Model", value: vehicle.model_3d_url ? "Custom GLB" : "Studio 3D" },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-3"
                >
                  <spec.icon className="mb-1.5 h-4 w-4 text-electric-400" />
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">
                    {spec.label}
                  </p>
                  <p className="text-xs font-semibold text-white">{spec.value}</p>
                </div>
              ))}
            </div>

            {vehicle.features && vehicle.features.length > 0 && (
              <div className="mb-7">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Highlights
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {vehicle.features.map((feat) => (
                    <div
                      key={feat}
                      className="flex items-center gap-2 text-sm text-slate-200"
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-electric-500/15 text-electric-400">
                        <Check className="h-3 w-3" />
                      </span>
                      {feat}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
              <Link
                to={`/fleet/${vehicle.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-electric-400"
              >
                Open Dedicated Vehicle Page <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <div className="flex gap-3">
                <button type="button" onClick={onClose} className="btn-secondary !py-2.5 !text-xs">
                  Close
                </button>
                <Link
                  to={`/book?vehicle=${vehicle.slug}`}
                  onClick={onClose}
                  className="btn-primary !py-2.5 !text-xs"
                >
                  Request Booking
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
