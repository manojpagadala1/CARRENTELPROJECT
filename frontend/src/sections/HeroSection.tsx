import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ArrowDown, ArrowRight, CalendarCheck, MapPin } from "lucide-react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { HeroPhoto3D } from "../components/HeroPhoto3D";
import { BRAND } from "../utils/constants";

export function HeroSection() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reduced || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 34,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        delay: 0.12,
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  const scrollToShowroom = () => {
    document.getElementById("showroom")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[90vh] w-full items-center overflow-hidden bg-transparent"
    >
      {/* Subtle readability wash while dynamic theme colors shine through */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-transparent via-transparent to-[#040814]/45" />

      {/* Hero Content + Real 3D Photo Stage */}
      <div className="relative z-20 mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-20">
        {/* Left Copy Column */}
        <div className="lg:col-span-5">
          <div className="hero-stagger mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-navy-900/55 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-100 backdrop-blur-md">
            <MapPin className="h-3.5 w-3.5" style={{ color: "var(--theme-secondary)" }} />
            Madhapur, Hyderabad • {BRAND.tagline}
          </div>

          <h1 className="hero-stagger font-display text-5xl font-extrabold leading-[1.03] tracking-tight text-white sm:text-6xl xl:text-7xl">
            YOUR JOURNEY.
            <span className="theme-gradient-text mt-1 block">
              YOUR RULES.
            </span>
          </h1>

          <p className="hero-stagger mt-6 max-w-lg text-base leading-relaxed text-slate-200/90 sm:text-lg">
            Experience the freedom of driving. Choose your car, book your journey, and
            explore without limits.
          </p>

          <p className="hero-stagger mt-2 font-display text-xs uppercase tracking-[0.28em] text-slate-400">
            {BRAND.secondaryTagline}
          </p>

          <div className="hero-stagger mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={scrollToShowroom}
              className="btn-primary group"
            >
              EXPLORE OUR CARS
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <Link to="/book" className="btn-secondary">
              <CalendarCheck className="h-4 w-4" style={{ color: "var(--theme-secondary)" }} />
              BOOK YOUR RIDE
            </Link>
          </div>
        </div>

        {/* Right Interactive 3D Real Car Photo Column */}
        <div className="hero-stagger lg:col-span-7">
          <HeroPhoto3D />
        </div>
      </div>

      {/* Scroll Indicator */}
      <button
        type="button"
        onClick={scrollToShowroom}
        aria-label="Scroll to 3D showroom"
        className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1 text-[10px] font-medium uppercase tracking-[0.25em] text-slate-400 transition hover:text-white"
      >
        <span>Scroll</span>
        <ArrowDown className="h-4 w-4 animate-bounce" style={{ color: "var(--theme-secondary)" }} />
      </button>
    </section>
  );
}
