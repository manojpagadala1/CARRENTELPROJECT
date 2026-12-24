import { motion } from "framer-motion";
import { Fuel, Gauge, Snowflake, Users, ArrowUpRight, CalendarCheck } from "lucide-react";
import { Link } from "react-router-dom";
import type { Vehicle } from "../types";
import { AVAILABILITY_META } from "../utils/constants";
import { formatINR } from "../utils/pricing";
import { TiltCard3D } from "../animations/TiltCard3D";

interface VehicleCardProps {
  vehicle: Vehicle;
  onViewDetails?: (vehicle: Vehicle) => void;
  index?: number;
}

export function VehicleCard({ vehicle, onViewDetails, index = 0 }: VehicleCardProps) {
  const status = AVAILABILITY_META[vehicle.availability_status] || AVAILABILITY_META.available;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <TiltCard3D className="glass-card group flex h-full flex-col overflow-hidden" maxTilt={6}>
      {/* Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-950">
        <img
          src={vehicle.image_url || "/images/hyundai-creta.jpg"}
          alt={vehicle.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-obsidian/30" />

        {/* Category pill */}
        <span className="absolute left-3.5 top-3.5 rounded-full border border-white/15 bg-obsidian/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white backdrop-blur-md">
          {vehicle.category}
        </span>

        {/* Availability pill */}
        <span
          className={`absolute right-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md ${status.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
          {status.label}
        </span>

        {/* Price overlay */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-slate-300">
              {vehicle.is_sample_price ? "Est. Sample Rate" : "Daily Rate"}
            </p>
            <p className="font-display text-2xl font-bold text-white">
              {formatINR(vehicle.daily_price)}
              <span className="ml-1 text-xs font-normal text-slate-300">/day</span>
            </p>
          </div>
          <span
            className="h-3.5 w-3.5 rounded-full border border-white/40 shadow-sm"
            style={{ backgroundColor: vehicle.color_hex }}
            title={`Color: ${vehicle.color_name}`}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold text-white transition group-hover:text-electric-400">
              {vehicle.name}
            </h3>
            <p className="text-xs text-slate-400">{vehicle.brand}</p>
          </div>
        </div>

        {/* Spec grid */}
        <div className="mb-5 grid grid-cols-2 gap-2.5 text-xs text-slate-300">
          <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2">
            <Gauge className="h-3.5 w-3.5 text-electric-400" />
            <span>{vehicle.transmission}</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2">
            <Fuel className="h-3.5 w-3.5 text-electric-400" />
            <span>{vehicle.fuel_type}</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2">
            <Users className="h-3.5 w-3.5 text-electric-400" />
            <span>{vehicle.seating_capacity} Seats</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2">
            <Snowflake className="h-3.5 w-3.5 text-electric-400" />
            <span className="truncate" title={vehicle.air_conditioning}>
              AC Equipped
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-auto grid grid-cols-2 gap-2.5">
          {onViewDetails ? (
            <button
              type="button"
              onClick={() => onViewDetails(vehicle)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white transition hover:border-electric-400/50 hover:text-electric-400"
            >
              View Details <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <Link
              to={`/fleet/${vehicle.slug}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white transition hover:border-electric-400/50 hover:text-electric-400"
            >
              View Details <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
          <Link
            to={`/book?vehicle=${vehicle.slug}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-electric-600 to-electric-400 px-3 py-2.5 text-xs font-semibold text-white shadow-glow-sm transition hover:brightness-110"
          >
            <CalendarCheck className="h-3.5 w-3.5" /> Book Now
          </Link>
        </div>
      </div>
      </TiltCard3D>
    </motion.div>
  );
}
