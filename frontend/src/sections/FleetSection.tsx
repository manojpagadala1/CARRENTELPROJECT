import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, RefreshCw } from "lucide-react";
import type { Vehicle } from "../types";
import { VEHICLE_CATEGORIES } from "../utils/constants";
import { VehicleCard } from "../components/VehicleCard";

interface FleetSectionProps {
  vehicles: Vehicle[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  onViewDetails: (vehicle: Vehicle) => void;
  showHeader?: boolean;
  showViewAll?: boolean;
}

export function FleetSection({
  vehicles,
  loading,
  error,
  onRetry,
  onViewDetails,
  showHeader = true,
  showViewAll = true,
}: FleetSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All Cars");

  const filtered = useMemo(() => {
    if (selectedCategory === "All Cars") return vehicles;
    return vehicles.filter((v) => v.category === selectedCategory);
  }, [vehicles, selectedCategory]);

  return (
    <section id="fleet" className="relative border-t border-white/10 bg-transparent py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {showHeader && (
          <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="section-eyebrow mb-4">Explore Our Fleet</span>
              <h2 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
                Choose Your Perfect{" "}
                <span className="theme-gradient-text">Drive</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm text-slate-400 sm:text-base">
                Every vehicle listing shows editable sample rental pricing until confirmed
                by our team. Filter by body style to find the ideal ride.
              </p>
            </div>
            {showViewAll && (
              <Link to="/fleet" className="btn-secondary !py-2.5 !text-xs self-start md:self-auto">
                View Complete Fleet <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        )}

        {/* Filter Pills */}
        <div className="mb-10 flex flex-wrap gap-2">
          {VEHICLE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all ${
                  active
                    ? "bg-gradient-to-r from-electric-600 to-electric-400 text-white shadow-glow-sm"
                    : "border border-white/15 bg-white/[0.03] text-slate-300 hover:border-electric-400/50 hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Content States */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-96 animate-pulse rounded-2xl border border-white/10 bg-navy-900/40"
              />
            ))}
          </div>
        ) : error ? (
          <div className="glass-panel flex flex-col items-center justify-center gap-4 rounded-3xl p-12 text-center">
            <p className="text-sm font-medium text-red-300">{error}</p>
            {onRetry && (
              <button type="button" onClick={onRetry} className="btn-secondary !py-2 !text-xs">
                <RefreshCw className="h-3.5 w-3.5" /> Retry Loading Fleet
              </button>
            )}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-panel flex flex-col items-center justify-center gap-3 rounded-3xl p-14 text-center">
            <p className="font-display text-xl font-bold text-white">
              No {selectedCategory} vehicles listed yet
            </p>
            <p className="max-w-md text-sm text-slate-400">
              Try switching to another category or contact our Madhapur desk to check
              upcoming additions.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory("All Cars")}
              className="btn-secondary mt-2 !py-2 !text-xs"
            >
              Show All Cars
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((vehicle, idx) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                index={idx}
                onViewDetails={onViewDetails}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
