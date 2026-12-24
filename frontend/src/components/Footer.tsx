import { Link } from "react-router-dom";
import { ExternalLink, MapPin, MessageCircle, Phone } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { BRAND, buildWhatsAppUrl } from "../utils/constants";

export function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-[#040814]/65 backdrop-blur-xl">
      <div className="shimmer-line h-[1px] w-full" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo showTagline />
            <p className="text-sm leading-relaxed text-slate-400">
              {BRAND.secondaryTagline} Self-drive car rental service based in Madhapur,
              Hyderabad. Discover well-maintained hatchbacks, SUVs, and family cars.
            </p>
            <p className="text-xs text-slate-500">
              Note: Sample vehicle specifications and rental estimates are editable and
              subject to business confirmation.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/fleet" className="transition hover:text-white">
                  Our Fleet
                </Link>
              </li>
              <li>
                <Link to="/book" className="transition hover:text-white">
                  Book Your Ride
                </Link>
              </li>
              <li>
                <Link to="/track" className="transition hover:text-white">
                  Track Booking Request
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/admin" className="transition hover:text-electric-400">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">
              Contact Numbers
            </h4>
            <div className="space-y-3 text-sm">
              {BRAND.phones.map((num) => (
                <a
                  key={num}
                  href={`tel:${num}`}
                  className="flex items-center gap-2.5 text-slate-200 transition hover:text-electric-400"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-electric-500/10 text-electric-400">
                    <Phone className="h-3.5 w-3.5" />
                  </span>
                  +91 {num}
                </a>
              ))}
              <a
                href={buildWhatsAppUrl("Hi TN Self Drives, I would like to inquire about self-drive car rentals.")}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-emerald-400 transition hover:text-emerald-300"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10">
                  <MessageCircle className="h-3.5 w-3.5" />
                </span>
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-electric-400">
              Location
            </h4>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-electric-400" />
                <span>{BRAND.locationFull}</span>
              </div>
              <a
                href={BRAND.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition hover:border-electric-400/50 hover:text-electric-400"
              >
                Open in Google Maps <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <p className="tracking-[0.2em] text-slate-400">{BRAND.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
