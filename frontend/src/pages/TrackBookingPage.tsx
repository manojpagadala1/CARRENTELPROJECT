import { useState } from "react";
import { AlertCircle, Search } from "lucide-react";
import { lookupBooking } from "../services/api";
import type { BookingLookupResult } from "../types";
import { BOOKING_STATUS_META } from "../utils/constants";
import { formatINR } from "../utils/pricing";

export function TrackBookingPage() {
  const [ref, setRef] = useState("");
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BookingLookupResult | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (!ref.trim() || !mobile.trim()) {
      setError("Please enter both your booking reference code and mobile number.");
      return;
    }
    setLoading(true);
    try {
      const data = await lookupBooking(ref, mobile);
      setResult(data);
    } catch (err: any) {
      setError(err?.message || "No matching booking request found.");
    } finally {
      setLoading(false);
    }
  };

  const statusMeta = result
    ? BOOKING_STATUS_META[result.status] || BOOKING_STATUS_META.pending
    : null;

  return (
    <div className="min-h-screen bg-transparent py-16">
      <div className="mx-auto max-w-xl px-4">
        <div className="mb-8 text-center">
          <span className="section-eyebrow mb-4">Status Lookup</span>
          <h1 className="font-display text-4xl font-extrabold text-white">
            Track Your <span className="text-electric-400">Booking</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Enter your unique booking reference code and mobile number to check live
            confirmation status.
          </p>
        </div>

        <form onSubmit={handleSearch} className="glass-panel space-y-4 rounded-3xl p-7">
          <div>
            <label className="label-dark">Booking Reference Code</label>
            <input
              value={ref}
              onChange={(e) => setRef(e.target.value.toUpperCase())}
              placeholder="e.g., TN-20261220-AB12"
              className="input-dark font-mono uppercase"
            />
          </div>
          <div>
            <label className="label-dark">Mobile Number</label>
            <input
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="10-digit mobile number used during booking"
              className="input-dark"
            />
          </div>
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            <Search className="h-4 w-4" />
            {loading ? "Searching..." : "Check Status"}
          </button>
        </form>

        {result && statusMeta && (
          <div className="glass-panel mt-6 space-y-4 rounded-3xl p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-400">
                  Reference
                </p>
                <p className="font-mono text-xl font-bold text-white">
                  {result.reference_code}
                </p>
              </div>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Vehicle</span>
                <span className="font-semibold text-white">{result.vehicle_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Pickup</span>
                <span className="text-white">
                  {result.pickup_date} • {result.pickup_time}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Return</span>
                <span className="text-white">
                  {result.return_date} • {result.return_time}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3">
                <span className="text-slate-400">
                  Estimated ({result.estimated_days} day
                  {result.estimated_days > 1 ? "s" : ""})
                </span>
                <span className="font-display text-xl font-bold text-electric-400">
                  {formatINR(result.estimated_amount)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
