import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CarFront,
  Check,
  Edit3,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import {
  createBanner,
  createReview,
  createVehicle,
  deleteBanner,
  deleteReview,
  deleteVehicle,
  fetchAdminBanners,
  fetchAdminBookings,
  fetchAdminMessages,
  fetchAdminReviews,
  fetchAdminStats,
  fetchAdminVehicles,
  markMessageRead,
  updateBanner,
  updateBookingStatus,
  updateReview,
  updateVehicle,
} from "../services/api";
import type {
  AdminStats,
  AvailabilityStatus,
  BodyType3D,
  Booking,
  BookingStatus,
  ContactMessage,
  CustomerReview,
  PromoBanner,
  Vehicle,
  VehicleCategory,
} from "../types";
import { AVAILABILITY_META, BOOKING_STATUS_META } from "../utils/constants";
import { formatINR } from "../utils/pricing";

type AdminTab = "bookings" | "fleet" | "banners" | "reviews" | "messages";

const EMPTY_VEHICLE_FORM = {
  name: "",
  brand: "",
  category: "SUV" as VehicleCategory,
  body_type_3d: "suv" as BodyType3D,
  daily_price: "2500",
  is_sample_price: true,
  transmission: "Manual" as "Manual" | "Automatic",
  fuel_type: "Petrol" as "Petrol" | "Diesel" | "CNG" | "Hybrid" | "Electric",
  seating_capacity: 5,
  air_conditioning: "Automatic Climate Control",
  luggage_capacity: "3 Bags",
  color_name: "Midnight Blue",
  color_hex: "#1e3a8a",
  image_url: "/images/hyundai-creta.jpg",
  model_3d_url: "",
  description: "",
  availability_status: "available" as AvailabilityStatus,
  is_active: true,
};

function LoginView() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username, password);
    } catch (err: any) {
      setError(err?.message || "Invalid credentials or insufficient privileges.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[82vh] items-center justify-center bg-obsidian px-4 py-16">
      <div className="glass-panel w-full max-w-md rounded-3xl p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-electric-500/15 text-electric-400">
            <Lock className="h-7 w-7" />
          </span>
          <h1 className="font-display text-3xl font-extrabold text-white">
            Admin <span className="text-electric-400">Portal</span>
          </h1>
          <p className="mt-1.5 text-xs text-slate-400">
            Sign in with authorized TN Self Drives staff credentials.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-dark">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              placeholder="Admin username"
              className="input-dark"
            />
          </div>
          <div>
            <label className="label-dark">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className="input-dark"
            />
          </div>
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <ShieldCheck className="h-4 w-4" />
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const [tab, setTab] = useState<AdminTab>("bookings");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [bookingFilter, setBookingFilter] = useState<string>("all");

  // Vehicle modal state
  const [vehicleModalOpen, setVehicleModalOpen] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState<number | null>(null);
  const [vehicleForm, setVehicleForm] = useState(EMPTY_VEHICLE_FORM);

  // Banner form state
  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerSubtitle, setBannerSubtitle] = useState("");
  const [bannerBadge, setBannerBadge] = useState("OFFER");
  const [bannerAccent, setBannerAccent] = useState<"electric" | "red" | "yellow">("yellow");
  const [bannerCta, setBannerCta] = useState("Explore Fleet");

  // Review form state
  const [revName, setRevName] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revTrip, setRevTrip] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [s, b, v, bn, r, m] = await Promise.all([
        fetchAdminStats(),
        fetchAdminBookings(),
        fetchAdminVehicles(),
        fetchAdminBanners(),
        fetchAdminReviews(),
        fetchAdminMessages(),
      ]);
      setStats(s);
      setBookings(b);
      setVehicles(v);
      setBanners(bn);
      setReviews(r);
      setMessages(m);
    } catch (err: any) {
      setError(err?.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (authLoading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-obsidian text-sm text-slate-400">
        Verifying session...
      </div>
    );
  }

  if (!user) return <LoginView />;

  const handleBookingStatus = async (id: number, status: BookingStatus) => {
    try {
      await updateBookingStatus(id, status);
      showToast(`Booking marked as ${status}.`);
      loadAll();
    } catch (err: any) {
      setError(err?.message || "Could not update booking.");
    }
  };

  const openAddVehicle = () => {
    setEditingVehicleId(null);
    setVehicleForm(EMPTY_VEHICLE_FORM);
    setVehicleModalOpen(true);
  };

  const openEditVehicle = (v: Vehicle) => {
    setEditingVehicleId(v.id);
    setVehicleForm({
      name: v.name,
      brand: v.brand,
      category: v.category,
      body_type_3d: v.body_type_3d,
      daily_price: String(v.daily_price),
      is_sample_price: v.is_sample_price,
      transmission: v.transmission,
      fuel_type: v.fuel_type,
      seating_capacity: v.seating_capacity,
      air_conditioning: v.air_conditioning,
      luggage_capacity: v.luggage_capacity,
      color_name: v.color_name,
      color_hex: v.color_hex,
      image_url: v.image_url,
      model_3d_url: v.model_3d_url || "",
      description: v.description,
      availability_status: v.availability_status,
      is_active: v.is_active,
    });
    setVehicleModalOpen(true);
  };

  const handleSaveVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingVehicleId) {
        await updateVehicle(editingVehicleId, vehicleForm);
        showToast("Vehicle updated successfully.");
      } else {
        await createVehicle(vehicleForm);
        showToast("New vehicle added.");
      }
      setVehicleModalOpen(false);
      loadAll();
    } catch (err: any) {
      setError(err?.message || "Failed to save vehicle.");
    }
  };

  const handleDeleteVehicle = async (v: Vehicle) => {
    if (!window.confirm(`Delete ${v.name}? This cannot be undone.`)) return;
    try {
      await deleteVehicle(v.id);
      showToast(`${v.name} removed.`);
      loadAll();
    } catch (err: any) {
      setError(err?.message || "Cannot delete vehicle (it may have linked bookings).");
    }
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerTitle.trim()) return;
    try {
      await createBanner({
        title: bannerTitle.trim(),
        subtitle: bannerSubtitle.trim(),
        badge_text: bannerBadge.trim() || "UPDATE",
        accent: bannerAccent,
        cta_text: bannerCta.trim(),
        cta_link: "/fleet",
        is_active: false, // Draft by default until validity confirmed
      });
      setBannerTitle("");
      setBannerSubtitle("");
      showToast("Draft banner created. Toggle Active once validity is confirmed.");
      loadAll();
    } catch (err: any) {
      setError(err?.message || "Failed to create banner.");
    }
  };

  const handleToggleBanner = async (b: PromoBanner) => {
    try {
      await updateBanner(b.id, { is_active: !b.is_active });
      showToast(`Banner ${!b.is_active ? "published" : "moved to draft"}.`);
      loadAll();
    } catch (err: any) {
      setError(err?.message || "Failed to update banner.");
    }
  };

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    try {
      await createReview({
        customer_name: revName.trim(),
        rating: revRating,
        comment: revComment.trim(),
        trip_label: revTrip.trim(),
        is_published: false,
      });
      setRevName("");
      setRevComment("");
      setRevTrip("");
      showToast("Review saved as draft. Publish after verifying authenticity.");
      loadAll();
    } catch (err: any) {
      setError(err?.message || "Failed to add review.");
    }
  };

  const filteredBookings =
    bookingFilter === "all"
      ? bookings
      : bookings.filter((b) => b.status === bookingFilter);

  return (
    <div className="min-h-screen bg-transparent py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="section-eyebrow mb-2">
              <LayoutDashboard className="h-3.5 w-3.5" /> Admin Dashboard
            </span>
            <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              TN Self Drives Control Center
            </h1>
            <p className="text-xs text-slate-400">
              Signed in as <strong className="text-white">{user.username}</strong>
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadAll}
              className="btn-secondary !px-4 !py-2 !text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Toast / Error */}
        {toast && (
          <div className="mb-5 flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-xs font-medium text-emerald-200">
            <Check className="h-4 w-4" /> {toast}
          </div>
        )}
        {error && (
          <div className="mb-5 flex items-center justify-between gap-2 rounded-2xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-xs text-red-200">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" /> {error}
            </span>
            <button type="button" onClick={() => setError(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Stats Row */}
        {stats && (
          <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: "Total Vehicles", value: stats.total_vehicles, color: "text-white" },
              { label: "Available", value: stats.available_vehicles, color: "text-emerald-400" },
              { label: "Total Bookings", value: stats.total_bookings, color: "text-electric-400" },
              { label: "Pending", value: stats.pending_bookings, color: "text-amber-300" },
              { label: "Confirmed", value: stats.confirmed_bookings, color: "text-emerald-300" },
              { label: "Unread Msgs", value: stats.unread_messages, color: "text-accent-red" },
            ].map((card) => (
              <div key={card.label} className="glass-panel rounded-2xl p-4">
                <p className="text-[10px] uppercase tracking-widest text-slate-400">
                  {card.label}
                </p>
                <p className={`mt-1 font-display text-3xl font-extrabold ${card.color}`}>
                  {card.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {(
            [
              { id: "bookings", label: "Bookings", icon: LayoutDashboard, count: bookings.length },
              { id: "fleet", label: "Fleet", icon: CarFront, count: vehicles.length },
              { id: "banners", label: "Promo Banners", icon: Megaphone, count: banners.length },
              { id: "reviews", label: "Reviews", icon: MessageSquareQuote, count: reviews.length },
              { id: "messages", label: "Messages", icon: Inbox, count: messages.length },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? "bg-gradient-to-r from-electric-600 to-electric-400 text-white shadow-glow-sm"
                  : "border border-white/15 bg-white/[0.03] text-slate-300 hover:border-electric-400/50 hover:text-white"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
              <span className="rounded-full bg-black/25 px-2 py-0.5 text-[10px]">
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {/* BOOKINGS TAB */}
        {tab === "bookings" && (
          <div className="glass-panel rounded-3xl p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-white">Booking Requests</h2>
              <div className="flex flex-wrap gap-1.5">
                {["all", "pending", "confirmed", "rejected", "completed", "cancelled"].map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setBookingFilter(st)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${
                        bookingFilter === st
                          ? "bg-electric-500 text-white"
                          : "border border-white/10 bg-white/5 text-slate-300"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-400">
                No bookings found for this filter.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left text-xs">
                  <thead className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="py-3 pr-3">Reference</th>
                      <th className="py-3 pr-3">Customer</th>
                      <th className="py-3 pr-3">Vehicle</th>
                      <th className="py-3 pr-3">Trip Dates</th>
                      <th className="py-3 pr-3">Estimate</th>
                      <th className="py-3 pr-3">Status</th>
                      <th className="py-3">Update</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-200">
                    {filteredBookings.map((b) => {
                      const meta =
                        BOOKING_STATUS_META[b.status] || BOOKING_STATUS_META.pending;
                      return (
                        <tr key={b.id} className="hover:bg-white/[0.02]">
                          <td className="py-3.5 pr-3 font-mono font-semibold text-electric-400">
                            {b.reference_code}
                          </td>
                          <td className="py-3.5 pr-3">
                            <p className="font-semibold text-white">{b.customer_name}</p>
                            <p className="text-[11px] text-slate-400">{b.mobile_number}</p>
                            <p className="text-[11px] text-slate-500">{b.email}</p>
                          </td>
                          <td className="py-3.5 pr-3 font-medium text-white">
                            {b.vehicle_name}
                          </td>
                          <td className="py-3.5 pr-3">
                            <p>{b.pickup_date} → {b.return_date}</p>
                            <p className="text-[11px] text-slate-400">
                              {b.pickup_location}
                            </p>
                          </td>
                          <td className="py-3.5 pr-3 font-semibold text-white">
                            {formatINR(b.estimated_amount)}
                            <span className="block text-[10px] font-normal text-slate-400">
                              {b.estimated_days}d
                            </span>
                          </td>
                          <td className="py-3.5 pr-3">
                            <span
                              className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                          </td>
                          <td className="py-3.5">
                            <select
                              value={b.status}
                              onChange={(e) =>
                                handleBookingStatus(b.id, e.target.value as BookingStatus)
                              }
                              className="rounded-lg border border-white/15 bg-navy-950 px-2.5 py-1.5 text-[11px] text-white outline-none focus:border-electric-400"
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="rejected">Rejected</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* FLEET TAB */}
        {tab === "fleet" && (
          <div className="glass-panel rounded-3xl p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-white">Manage Fleet</h2>
              <button type="button" onClick={openAddVehicle} className="btn-primary !py-2 !text-xs">
                <Plus className="h-4 w-4" /> Add Vehicle
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {vehicles.map((v) => {
                const av =
                  AVAILABILITY_META[v.availability_status] || AVAILABILITY_META.available;
                return (
                  <div
                    key={v.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-navy-950/70"
                  >
                    <img
                      src={v.image_url || "/images/hyundai-creta.jpg"}
                      alt={v.name}
                      className="h-36 w-full object-cover"
                    />
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] uppercase tracking-widest text-electric-400">
                            {v.category}
                          </p>
                          <h3 className="font-display text-lg font-bold text-white">
                            {v.name}
                          </h3>
                        </div>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${av.badgeClass}`}
                        >
                          {av.label}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-bold text-white">
                        {formatINR(v.daily_price)}/day{" "}
                        {v.is_sample_price && (
                          <span className="text-[10px] font-normal text-amber-300">
                            (sample)
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {v.transmission} • {v.fuel_type} • {v.seating_capacity} seats
                      </p>

                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditVehicle(v)}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-semibold text-white hover:border-electric-400/50"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteVehicle(v)}
                          className="inline-flex items-center justify-center rounded-xl border border-red-400/25 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20"
                          title="Delete vehicle"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* BANNERS TAB */}
        {tab === "banners" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateBanner}
              className="glass-panel space-y-4 rounded-3xl p-6 lg:col-span-5"
            >
              <h2 className="font-display text-xl font-bold text-white">
                Create Promotional Banner
              </h2>
              <p className="text-xs text-slate-400">
                New banners are saved as <strong>Draft</strong> until you confirm offer
                validity and publish them.
              </p>
              <div>
                <label className="label-dark">Banner Title *</label>
                <input
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  required
                  placeholder="e.g., Weekend Getaway Offer"
                  className="input-dark"
                />
              </div>
              <div>
                <label className="label-dark">Subtitle</label>
                <input
                  value={bannerSubtitle}
                  onChange={(e) => setBannerSubtitle(e.target.value)}
                  placeholder="Brief terms or date validity"
                  className="input-dark"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-dark">Badge Text</label>
                  <input
                    value={bannerBadge}
                    onChange={(e) => setBannerBadge(e.target.value)}
                    className="input-dark"
                  />
                </div>
                <div>
                  <label className="label-dark">Accent Color</label>
                  <select
                    value={bannerAccent}
                    onChange={(e) => setBannerAccent(e.target.value as any)}
                    className="input-dark"
                  >
                    <option value="yellow">Amber Gold</option>
                    <option value="electric">Electric Blue</option>
                    <option value="red">Crimson Red</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label-dark">CTA Label</label>
                <input
                  value={bannerCta}
                  onChange={(e) => setBannerCta(e.target.value)}
                  className="input-dark"
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                <Plus className="h-4 w-4" /> Save Draft Banner
              </button>
            </form>

            <div className="glass-panel space-y-3 rounded-3xl p-6 lg:col-span-7">
              <h2 className="mb-3 font-display text-xl font-bold text-white">
                Existing Banners
              </h2>
              {banners.map((bn) => (
                <div
                  key={bn.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-navy-950/70 p-4"
                >
                  <div className="max-w-md">
                    <div className="mb-1 flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          bn.is_active
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-slate-600/30 text-slate-300"
                        }`}
                      >
                        {bn.is_active ? "Published" : "Draft"}
                      </span>
                      <span className="text-[10px] uppercase text-slate-400">
                        {bn.badge_text}
                      </span>
                    </div>
                    <p className="font-semibold text-white">{bn.title}</p>
                    {bn.subtitle && (
                      <p className="mt-0.5 text-xs text-slate-400">{bn.subtitle}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleBanner(bn)}
                      className="btn-secondary !px-3.5 !py-1.5 !text-xs"
                    >
                      {bn.is_active ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("Delete this banner?")) {
                          deleteBanner(bn.id).then(loadAll);
                        }
                      }}
                      className="rounded-lg border border-red-400/25 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* REVIEWS TAB */}
        {tab === "reviews" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateReview}
              className="glass-panel space-y-4 rounded-3xl p-6 lg:col-span-5"
            >
              <h2 className="font-display text-xl font-bold text-white">
                Add Genuine Review
              </h2>
              <p className="text-xs text-slate-400">
                Only add real feedback submitted by verified customers.
              </p>
              <div>
                <label className="label-dark">Customer Name *</label>
                <input
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  required
                  className="input-dark"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-dark">Rating</label>
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="input-dark"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-dark">Trip Label</label>
                  <input
                    value={revTrip}
                    onChange={(e) => setRevTrip(e.target.value)}
                    placeholder="e.g., Srisailam Trip"
                    className="input-dark"
                  />
                </div>
              </div>
              <div>
                <label className="label-dark">Review Comment *</label>
                <textarea
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  required
                  rows={3}
                  className="input-dark resize-none"
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                <Plus className="h-4 w-4" /> Save Draft Review
              </button>
            </form>

            <div className="glass-panel space-y-3 rounded-3xl p-6 lg:col-span-7">
              <h2 className="mb-3 font-display text-xl font-bold text-white">
                Customer Reviews
              </h2>
              {reviews.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">
                  No customer reviews added yet.
                </p>
              ) : (
                reviews.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-white/10 bg-navy-950/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-white">
                          {r.customer_name} • {r.rating}/5
                        </p>
                        <p className="text-xs text-slate-400">{r.comment}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateReview(r.id, { is_published: !r.is_published }).then(loadAll)
                          }
                          className="btn-secondary !px-3 !py-1.5 !text-xs"
                        >
                          {r.is_published ? "Hide" : "Publish"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteReview(r.id).then(loadAll)}
                          className="rounded-lg border border-red-400/25 bg-red-500/10 p-2 text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* MESSAGES TAB */}
        {tab === "messages" && (
          <div className="glass-panel space-y-3 rounded-3xl p-6">
            <h2 className="mb-3 font-display text-xl font-bold text-white">
              Customer Inquiries
            </h2>
            {messages.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-400">
                No contact inquiries received yet.
              </p>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-2xl border p-4 ${
                    m.is_read
                      ? "border-white/10 bg-navy-950/50"
                      : "border-electric-400/35 bg-electric-500/10"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">
                        {m.full_name}{" "}
                        <span className="ml-2 text-xs font-normal text-electric-400">
                          {m.phone}
                        </span>
                      </p>
                      {m.subject && (
                        <p className="text-xs font-medium text-slate-200">{m.subject}</p>
                      )}
                      <p className="mt-1 text-sm text-slate-300">{m.message}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => markMessageRead(m.id, !m.is_read).then(loadAll)}
                      className="btn-secondary !px-3 !py-1.5 !text-xs"
                    >
                      {m.is_read ? "Mark Unread" : "Mark Read"}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Vehicle Modal */}
      {vehicleModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-md"
          onClick={() => setVehicleModalOpen(false)}
        >
          <form
            onSubmit={handleSaveVehicle}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">
                {editingVehicleId ? "Edit Vehicle" : "Add New Vehicle"}
              </h2>
              <button
                type="button"
                onClick={() => setVehicleModalOpen(false)}
                className="rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-dark">Vehicle Name *</label>
                <input
                  required
                  value={vehicleForm.name}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, name: e.target.value })}
                  className="input-dark"
                />
              </div>
              <div>
                <label className="label-dark">Brand *</label>
                <input
                  required
                  value={vehicleForm.brand}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, brand: e.target.value })}
                  className="input-dark"
                />
              </div>
              <div>
                <label className="label-dark">Category</label>
                <select
                  value={vehicleForm.category}
                  onChange={(e) =>
                    setVehicleForm({
                      ...vehicleForm,
                      category: e.target.value as VehicleCategory,
                    })
                  }
                  className="input-dark"
                >
                  <option value="Hatchback">Hatchback</option>
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Family Car">Family Car</option>
                </select>
              </div>
              <div>
                <label className="label-dark">3D Body Shape</label>
                <select
                  value={vehicleForm.body_type_3d}
                  onChange={(e) =>
                    setVehicleForm({
                      ...vehicleForm,
                      body_type_3d: e.target.value as BodyType3D,
                    })
                  }
                  className="input-dark"
                >
                  <option value="hatchback">Hatchback</option>
                  <option value="sedan">Sedan</option>
                  <option value="suv">SUV</option>
                  <option value="mpv">MPV</option>
                </select>
              </div>
              <div>
                <label className="label-dark">Daily Price (INR) *</label>
                <input
                  type="number"
                  required
                  min={100}
                  value={vehicleForm.daily_price}
                  onChange={(e) =>
                    setVehicleForm({ ...vehicleForm, daily_price: e.target.value })
                  }
                  className="input-dark"
                />
              </div>
              <div>
                <label className="label-dark">Availability</label>
                <select
                  value={vehicleForm.availability_status}
                  onChange={(e) =>
                    setVehicleForm({
                      ...vehicleForm,
                      availability_status: e.target.value as AvailabilityStatus,
                    })
                  }
                  className="input-dark"
                >
                  <option value="available">Available</option>
                  <option value="booked">Booked</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
              <div>
                <label className="label-dark">Transmission</label>
                <select
                  value={vehicleForm.transmission}
                  onChange={(e) =>
                    setVehicleForm({
                      ...vehicleForm,
                      transmission: e.target.value as "Manual" | "Automatic",
                    })
                  }
                  className="input-dark"
                >
                  <option value="Manual">Manual</option>
                  <option value="Automatic">Automatic</option>
                </select>
              </div>
              <div>
                <label className="label-dark">Fuel Type</label>
                <select
                  value={vehicleForm.fuel_type}
                  onChange={(e) =>
                    setVehicleForm({
                      ...vehicleForm,
                      fuel_type: e.target.value as any,
                    })
                  }
                  className="input-dark"
                >
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="CNG">CNG</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Electric">Electric</option>
                </select>
              </div>
              <div>
                <label className="label-dark">Seating Capacity</label>
                <input
                  type="number"
                  min={2}
                  max={12}
                  value={vehicleForm.seating_capacity}
                  onChange={(e) =>
                    setVehicleForm({
                      ...vehicleForm,
                      seating_capacity: Number(e.target.value),
                    })
                  }
                  className="input-dark"
                />
              </div>
              <div>
                <label className="label-dark">Paint Color Hex</label>
                <input
                  value={vehicleForm.color_hex}
                  onChange={(e) =>
                    setVehicleForm({ ...vehicleForm, color_hex: e.target.value })
                  }
                  className="input-dark font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-dark">Image URL</label>
                <input
                  value={vehicleForm.image_url}
                  onChange={(e) =>
                    setVehicleForm({ ...vehicleForm, image_url: e.target.value })
                  }
                  className="input-dark"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-dark">Optional Custom .GLB 3D Model URL</label>
                <input
                  value={vehicleForm.model_3d_url}
                  onChange={(e) =>
                    setVehicleForm({ ...vehicleForm, model_3d_url: e.target.value })
                  }
                  placeholder="/models/hyundai-creta.glb"
                  className="input-dark"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-dark">Description</label>
                <textarea
                  rows={3}
                  value={vehicleForm.description}
                  onChange={(e) =>
                    setVehicleForm({ ...vehicleForm, description: e.target.value })
                  }
                  className="input-dark resize-none"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={vehicleForm.is_sample_price}
                  onChange={(e) =>
                    setVehicleForm({ ...vehicleForm, is_sample_price: e.target.checked })
                  }
                />
                Label as editable sample price
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={vehicleForm.is_active}
                  onChange={(e) =>
                    setVehicleForm({ ...vehicleForm, is_active: e.target.checked })
                  }
                />
                Visible on public site
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setVehicleModalOpen(false)}
                className="btn-secondary !py-2.5 !text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary !py-2.5 !text-xs">
                Save Vehicle
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
