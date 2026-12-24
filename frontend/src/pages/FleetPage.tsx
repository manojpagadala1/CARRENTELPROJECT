import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { fetchVehicles } from "../services/api";
import type { Vehicle } from "../types";
import { VEHICLE_CATEGORIES } from "../utils/constants";
import { VehicleCard } from "../components/VehicleCard";
import { VehicleDetailModal } from "../components/VehicleDetailModal";

export function FleetPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState("All Cars");
  const [transmission, setTransmission] = useState("All");
  const [fuel, setFuel] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setVehicles(await fetchVehicles());
    } catch (err: any) {
      setError(err?.message || "Unable to load fleet.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      if (category !== "All Cars" && v.category !== category) return false;
      if (transmission !== "All" && v.transmission !== transmission) return false;
      if (fuel !== "All" && v.fuel_type !== fuel) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          v.name.toLowerCase().includes(q) ||
          v.brand.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [vehicles, category, transmission, fuel, search]);

  return (
    <div className="min-h-screen bg-transparent py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <span className="section-eyebrow mb-4">Complete Fleet</span>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Explore Our <span className="text-electric-400">Vehicles</span>
          </h1>
          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            Filter by category, transmission, or fuel type. Daily rental rates shown are
            editable sample estimates subject to confirmation.
          </p>
        </div>

        {/* Filters */}
        <div className="glass-panel mb-10 rounded-3xl p-5">
          <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-white/10">
            {VEHICLE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  category === cat
                    ? "bg-gradient-to-r from-electric-600 to-electric-400 text-white shadow-glow-sm"
                    : "border border-white/15 bg-white/[0.03] text-slate-300 hover:border-electric-400/50 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search model or brand..."
                className="input-dark pl-10"
              />
            </div>
            <select
              value={transmission}
              onChange={(e) => setTransmission(e.target.value)}
              className="input-dark"
            >
              <option value="All">All Transmissions</option>
              <option value="Manual">Manual</option>
              <option value="Automatic">Automatic</option>
            </select>
            <select
              value={fuel}
              onChange={(e) => setFuel(e.target.value)}
              className="input-dark"
            >
              <option value="All">All Fuel Types</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="CNG">CNG</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Electric">Electric</option>
            </select>
          </div>
        </div>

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
          <div className="glass-panel flex flex-col items-center gap-4 rounded-3xl p-12 text-center">
            <p className="text-sm text-red-300">{error}</p>
            <button type="button" onClick={load} className="btn-secondary !py-2 !text-xs">
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-panel rounded-3xl p-14 text-center">
            <p className="font-display text-xl font-bold text-white">No matching vehicles</p>
            <p className="mt-2 text-sm text-slate-400">
              Adjust your search or category filter to view available listings.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("All Cars");
                setTransmission("All");
                setFuel("All");
                setSearch("");
              }}
              className="btn-secondary mt-4 !py-2 !text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((v, idx) => (
              <VehicleCard
                key={v.id}
                vehicle={v}
                index={idx}
                onViewDetails={(veh) => setSelectedVehicle(veh)}
              />
            ))}
          </div>
        )}
      </div>

      <VehicleDetailModal
        vehicle={selectedVehicle}
        onClose={() => setSelectedVehicle(null)}
      />
    </div>
  );
}
