export const BRAND = {
  name: "TN SELF DRIVES",
  tagline: "DRIVE • EXPLORE • ENJOY",
  secondaryTagline: "Rent a Car... Travel Freely...",
  locationShort: "Ayyappa Society, Madhapur, Hyderabad",
  locationFull: "Ayyappa Society, Madhapur, Hyderabad, Telangana, India",
  phones: ["9515846153", "7095035386"] as const,
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || "919515846153",
  mapsUrl:
    import.meta.env.VITE_GOOGLE_MAPS_URL ||
    "https://www.google.com/maps/search/?api=1&query=Ayyappa+Society+Madhapur+Hyderabad+Telangana+India",
};

export const buildWhatsAppUrl = (message: string) =>
  `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;

export const VEHICLE_CATEGORIES = [
  "All Cars",
  "Hatchback",
  "Sedan",
  "SUV",
  "Family Car",
] as const;

export const BOOKING_STATUS_META: Record<
  string,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "Pending Verification",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  },
  confirmed: {
    label: "Confirmed",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  },
  rejected: {
    label: "Rejected",
    badgeClass: "bg-red-500/15 text-red-300 border-red-400/30",
  },
  completed: {
    label: "Completed",
    badgeClass: "bg-electric-500/15 text-electric-300 border-electric-400/30",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-slate-500/20 text-slate-300 border-slate-400/30",
  },
};

export const AVAILABILITY_META: Record<
  string,
  { label: string; dotClass: string; badgeClass: string }
> = {
  available: {
    label: "Available",
    dotClass: "bg-emerald-400",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  },
  booked: {
    label: "Currently Booked",
    dotClass: "bg-amber-400",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  },
  maintenance: {
    label: "Under Maintenance",
    dotClass: "bg-red-400",
    badgeClass: "bg-red-500/15 text-red-300 border-red-400/30",
  },
};
