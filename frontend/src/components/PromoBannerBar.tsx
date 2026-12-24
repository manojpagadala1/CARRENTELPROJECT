import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { fetchActiveBanner } from "../services/api";
import type { PromoBanner } from "../types";

export function PromoBannerBar() {
  const [banner, setBanner] = useState<PromoBanner | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchActiveBanner()
      .then((data) => {
        if (active && data && data.is_active) setBanner(data);
      })
      .catch(() => {
        // Silently skip if API unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  if (!banner || dismissed) return null;

  const accentClasses =
    banner.accent === "red"
      ? "from-red-600/90 via-rose-600/90 to-navy-900 border-red-400/30"
      : banner.accent === "yellow"
      ? "from-amber-500/20 via-navy-900 to-amber-500/20 border-amber-400/35"
      : "from-electric-600/25 via-navy-900 to-electric-500/25 border-electric-400/35";

  const badgeClasses =
    banner.accent === "red"
      ? "bg-white text-red-600"
      : banner.accent === "yellow"
      ? "bg-accent-yellow text-obsidian"
      : "bg-electric-400 text-obsidian";

  return (
    <div
      className={`relative z-50 border-b bg-gradient-to-r px-4 py-2 text-xs text-white backdrop-blur-md ${accentClasses}`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2 pr-8 text-center">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badgeClasses}`}
        >
          <Sparkles className="h-3 w-3" />
          {banner.badge_text}
        </span>
        <span className="font-semibold text-white">{banner.title}</span>
        {banner.subtitle && (
          <span className="hidden text-slate-200 md:inline">— {banner.subtitle}</span>
        )}
        {banner.cta_text && banner.cta_link && (
          <Link
            to={banner.cta_link}
            className="inline-flex items-center gap-1 font-semibold text-electric-400 underline-offset-4 hover:underline"
          >
            {banner.cta_text} <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={() => setDismissed(true)}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-300 hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
