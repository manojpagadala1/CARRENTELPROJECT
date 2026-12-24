import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  Search,
} from "lucide-react";
import { fetchVehicles, submitBooking } from "../services/api";
import type { Booking, Vehicle } from "../types";
import { BRAND, buildWhatsAppUrl } from "../utils/constants";
import { addDaysISO, calculateRentalEstimate, formatINR, getTodayISO } from "../utils/pricing";
import { bookingSchema, type BookingFormValues } from "../utils/validation";

export function BookingPage() {
  const [searchParams] = useSearchParams();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      vehicle: 0,
      customer_name: "",
      mobile_number: "",
      email: "",
      pickup_location: BRAND.locationShort,
      dropoff_location: BRAND.locationShort,
      pickup_date: addDaysISO(1),
      pickup_time: "09:00",
      return_date: addDaysISO(2),
      return_time: "09:00",
      additional_requirements: "",
    },
  });

  useEffect(() => {
    const requestedSlug = searchParams.get("vehicle");
    fetchVehicles()
      .then((list) => {
        setVehicles(list);
        if (list.length > 0) {
          const match = requestedSlug
            ? list.find((v) => v.slug === requestedSlug)
            : list[0];
          setValue("vehicle", (match || list[0]).id);
        }
      })
      .catch(() => setApiError("Could not load vehicles from backend API."))
      .finally(() => setLoadingVehicles(false));
  }, [searchParams, setValue]);

  const selectedVehicleId = Number(watch("vehicle"));
  const pickupDate = watch("pickup_date");
  const pickupTime = watch("pickup_time");
  const returnDate = watch("return_date");
  const returnTime = watch("return_time");

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === selectedVehicleId) || null,
    [vehicles, selectedVehicleId]
  );

  const estimate = useMemo(() => {
    if (!selectedVehicle) return { valid: false, days: 0, hours: 0, amount: 0 };
    return calculateRentalEstimate(
      selectedVehicle.daily_price,
      pickupDate,
      pickupTime,
      returnDate,
      returnTime
    );
  }, [selectedVehicle, pickupDate, pickupTime, returnDate, returnTime]);

  const onSubmit = async (values: BookingFormValues) => {
    setApiError(null);
    try {
      const booking = await submitBooking({
        ...values,
        vehicle: Number(values.vehicle),
      });
      setConfirmed(booking);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setApiError(err?.message || "Failed to submit booking request. Please try again.");
    }
  };

  if (confirmed) {
    return (
      <div className="min-h-screen bg-transparent py-16">
        <div className="mx-auto max-w-2xl px-4">
          <div className="glass-panel overflow-hidden rounded-3xl border border-emerald-400/30 p-8 sm:p-10">
            <div className="mb-6 flex flex-col items-center text-center">
              <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                <CheckCircle2 className="h-9 w-9" />
              </span>
              <span className="mb-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-300">
                Pending Availability Verification
              </span>
              <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
                Booking Request Submitted!
              </h1>
              <p className="mt-2 max-w-md text-sm text-slate-300">
                Please note: your vehicle is <strong>not reserved yet</strong> until our
                team verifies availability and confirms your request.
              </p>
            </div>

            <div className="mb-6 rounded-2xl border border-electric-400/30 bg-electric-500/10 p-5 text-center">
              <p className="text-[11px] uppercase tracking-[0.22em] text-electric-300">
                Your Booking Reference
              </p>
              <p className="mt-1 font-mono text-3xl font-bold tracking-wider text-white">
                {confirmed.reference_code}
              </p>
            </div>

            <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-400">Vehicle</span>
                <span className="font-semibold text-white">{confirmed.vehicle_name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400">Customer</span>
                <span className="font-semibold text-white">{confirmed.customer_name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400">Pickup</span>
                <span className="text-right text-white">
                  {confirmed.pickup_date} at {confirmed.pickup_time}
                  <span className="block text-xs text-slate-400">
                    {confirmed.pickup_location}
                  </span>
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400">Return</span>
                <span className="text-right text-white">
                  {confirmed.return_date} at {confirmed.return_time}
                  <span className="block text-xs text-slate-400">
                    {confirmed.dropoff_location}
                  </span>
                </span>
              </div>
              <div className="flex justify-between gap-4 border-t border-white/10 pt-3">
                <span className="text-slate-400">
                  Estimated Total ({confirmed.estimated_days} day
                  {confirmed.estimated_days > 1 ? "s" : ""})
                </span>
                <span className="font-display text-xl font-bold text-electric-400">
                  {formatINR(confirmed.estimated_amount)}
                </span>
              </div>
              {confirmed.is_sample_estimate && (
                <p className="text-right text-[11px] text-amber-300/90">
                  Based on editable sample daily rate — final pricing confirmed by TN Self Drives.
                </p>
              )}
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href={buildWhatsAppUrl(
                  `Hi TN Self Drives! I submitted booking request ${confirmed.reference_code} for ${confirmed.vehicle_name} (${confirmed.pickup_date} to ${confirmed.return_date}). Please confirm availability.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400"
              >
                <MessageCircle className="h-4 w-4" /> Confirm via WhatsApp
              </a>
              <Link to="/track" className="btn-secondary flex-1">
                <Search className="h-4 w-4" /> Track Status
              </Link>
            </div>
            <div className="mt-4 text-center">
              <Link to="/" className="text-xs text-slate-400 hover:text-electric-400">
                Return to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <span className="section-eyebrow mb-4">
            <CalendarCheck className="h-3.5 w-3.5" /> Booking Request
          </span>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Book Your <span className="text-electric-400">Self-Drive Ride</span>
          </h1>
          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            Submit your preferred vehicle and dates. Our Madhapur team will verify live
            availability and reach out to confirm your booking.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Booking Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="glass-panel space-y-6 rounded-3xl p-6 sm:p-8 lg:col-span-8"
          >
            {/* Vehicle Selection */}
            <div>
              <label className="label-dark">Select Vehicle *</label>
              {loadingVehicles ? (
                <div className="h-12 animate-pulse rounded-xl bg-white/5" />
              ) : (
                <select {...register("vehicle")} className="input-dark">
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.category} • {v.transmission} • {v.fuel_type}) —{" "}
                      {formatINR(v.daily_price)}/day
                      {v.is_sample_price ? " [Sample]" : ""}
                    </option>
                  ))}
                </select>
              )}
              {errors.vehicle && (
                <p className="mt-1 text-xs text-red-400">{errors.vehicle.message}</p>
              )}
            </div>

            {/* Customer Details */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-dark">Full Name *</label>
                <input
                  {...register("customer_name")}
                  placeholder="Enter your full name"
                  className="input-dark"
                />
                {errors.customer_name && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.customer_name.message}
                  </p>
                )}
              </div>
              <div>
                <label className="label-dark">Mobile Number *</label>
                <input
                  {...register("mobile_number")}
                  placeholder="e.g., 9876543210"
                  className="input-dark"
                />
                {errors.mobile_number && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.mobile_number.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="label-dark">Email Address *</label>
              <input
                {...register("email")}
                type="email"
                placeholder="you@example.com"
                className="input-dark"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            {/* Locations */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-dark">
                  <MapPin className="mr-1 inline h-3 w-3 text-electric-400" />
                  Pickup Location *
                </label>
                <input
                  {...register("pickup_location")}
                  placeholder="Pickup address or landmark"
                  className="input-dark"
                />
                {errors.pickup_location && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.pickup_location.message}
                  </p>
                )}
              </div>
              <div>
                <label className="label-dark">
                  <MapPin className="mr-1 inline h-3 w-3 text-accent-red" />
                  Drop-off Location *
                </label>
                <input
                  {...register("dropoff_location")}
                  placeholder="Drop-off address or landmark"
                  className="input-dark"
                />
                {errors.dropoff_location && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.dropoff_location.message}
                  </p>
                )}
              </div>
            </div>

            {/* Dates & Times */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="label-dark">Pickup Date *</label>
                <input
                  {...register("pickup_date")}
                  type="date"
                  min={getTodayISO()}
                  className="input-dark"
                />
                {errors.pickup_date && (
                  <p className="mt-1 text-xs text-red-400">{errors.pickup_date.message}</p>
                )}
              </div>
              <div>
                <label className="label-dark">Pickup Time *</label>
                <input {...register("pickup_time")} type="time" className="input-dark" />
                {errors.pickup_time && (
                  <p className="mt-1 text-xs text-red-400">{errors.pickup_time.message}</p>
                )}
              </div>
              <div>
                <label className="label-dark">Return Date *</label>
                <input
                  {...register("return_date")}
                  type="date"
                  min={pickupDate || getTodayISO()}
                  className="input-dark"
                />
                {errors.return_date && (
                  <p className="mt-1 text-xs text-red-400">{errors.return_date.message}</p>
                )}
              </div>
              <div>
                <label className="label-dark">Return Time *</label>
                <input {...register("return_time")} type="time" className="input-dark" />
                {errors.return_time && (
                  <p className="mt-1 text-xs text-red-400">{errors.return_time.message}</p>
                )}
              </div>
            </div>

            {estimate.error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {estimate.error}
              </div>
            )}

            <div>
              <label className="label-dark">Additional Requirements (Optional)</label>
              <textarea
                {...register("additional_requirements")}
                rows={3}
                placeholder="Child seat, outstation destination, preferred pickup instructions..."
                className="input-dark resize-none"
              />
            </div>

            {apiError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {apiError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || loadingVehicles || Boolean(estimate.error)}
              className="btn-primary w-full sm:w-auto"
            >
              <CalendarCheck className="h-4 w-4" />
              {isSubmitting ? "Submitting Request..." : "Submit Booking Request"}
            </button>
          </form>

          {/* Sticky Live Summary */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="glass-panel sticky top-28 rounded-3xl p-6">
              <h2 className="mb-4 font-display text-xl font-bold text-white">
                Booking Summary
              </h2>

              {selectedVehicle ? (
                <>
                  <div className="mb-4 overflow-hidden rounded-2xl border border-white/10">
                    <img
                      src={selectedVehicle.image_url || "/images/hyundai-creta.jpg"}
                      alt={selectedVehicle.name}
                      className="h-40 w-full object-cover"
                    />
                  </div>
                  <p className="text-xs uppercase tracking-widest text-electric-400">
                    {selectedVehicle.category}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-white">
                    {selectedVehicle.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {selectedVehicle.transmission} • {selectedVehicle.fuel_type} •{" "}
                    {selectedVehicle.seating_capacity} Seats
                  </p>

                  <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">
                        {selectedVehicle.is_sample_price
                          ? "Sample Daily Rate"
                          : "Daily Rate"}
                      </span>
                      <span className="font-semibold text-white">
                        {formatINR(selectedVehicle.daily_price)}/day
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <Clock className="h-3.5 w-3.5 text-electric-400" /> Duration
                      </span>
                      <span className="font-semibold text-white">
                        {estimate.valid
                          ? `${estimate.days} day${estimate.days > 1 ? "s" : ""} (~${estimate.hours}h)`
                          : "—"}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
                      <span className="font-medium text-slate-200">Estimated Total</span>
                      <span className="font-display text-3xl font-extrabold text-electric-400">
                        {estimate.valid ? formatINR(estimate.amount) : "₹0"}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-400">Select a vehicle to preview pricing.</p>
              )}

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>
                  This is a booking <strong>request</strong>, not a confirmed reservation.
                  Vehicle availability and final pricing are confirmed by TN Self Drives.
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
                <span>Need quick help?</span>
                <a
                  href={`tel:${BRAND.phones[0]}`}
                  className="inline-flex items-center gap-1 font-semibold text-electric-400 hover:underline"
                >
                  <Phone className="h-3 w-3" /> {BRAND.phones[0]}
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
