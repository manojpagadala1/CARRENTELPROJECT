import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Phone, ShieldCheck, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { BRAND } from "../utils/constants";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Fleet", to: "/fleet" },
  { label: "Book Now", to: "/book" },
  { label: "Track Booking", to: "/track" },
  { label: "Contact", to: "/contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-white/10 bg-navy-950/80 backdrop-blur-xl shadow-glass"
          : "border-b border-transparent bg-navy-950/35 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="TN Self Drives Home">
          <BrandLogo showTagline />
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1.5 backdrop-blur-md lg:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.to === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`rounded-full px-4 py-2 text-xs font-medium tracking-wide transition-all duration-200 ${
                  active
                    ? "bg-electric-500/20 text-electric-400 shadow-[inset_0_0_0_1px_rgba(56,189,248,0.4)]"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={`tel:${BRAND.phones[0]}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-electric-400/40 hover:text-electric-400"
          >
            <Phone className="h-3.5 w-3.5 text-electric-400" />
            {BRAND.phones[0]}
          </a>
          <Link
            to="/admin"
            title="Admin Dashboard"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:border-electric-400/50 hover:text-electric-400"
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>
          <Link to="/book" className="btn-primary !px-5 !py-2.5 !text-xs">
            Book Ride
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28 }}
            className="overflow-hidden border-t border-white/10 bg-navy-950/95 backdrop-blur-xl lg:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_LINKS.map((link) => {
                const active =
                  link.to === "/"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`block rounded-xl px-4 py-3 text-sm font-medium ${
                      active
                        ? "bg-electric-500/15 text-electric-400"
                        : "text-slate-200 hover:bg-white/5"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                to="/admin"
                className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-slate-300 hover:bg-white/5"
              >
                <ShieldCheck className="h-4 w-4 text-electric-400" />
                Admin Dashboard
              </Link>
              <div className="mt-3 grid grid-cols-2 gap-2 pt-2">
                <a
                  href={`tel:${BRAND.phones[0]}`}
                  className="btn-secondary !px-3 !py-2.5 !text-xs"
                >
                  <Phone className="h-3.5 w-3.5" /> Call Now
                </a>
                <Link to="/book" className="btn-primary !px-3 !py-2.5 !text-xs">
                  Book Ride
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
