import { motion } from "framer-motion";
import { BadgeIndianRupee, CarFront, Headphones, MousePointerClick, Sparkles } from "lucide-react";
import { TiltCard3D } from "../animations/TiltCard3D";

const REASONS = [
  {
    icon: CarFront,
    title: "Well-Maintained Vehicles",
    desc: "Clean, inspected hatchbacks, SUVs, and family cars prepared carefully before every self-drive pickup.",
    accent: "text-electric-400 bg-electric-500/15",
  },
  {
    icon: Sparkles,
    title: "Comfortable Journeys",
    desc: "Air-conditioned cabins with spacious seating suited for city commutes or long weekend highway drives.",
    accent: "text-sky-300 bg-sky-500/15",
  },
  {
    icon: BadgeIndianRupee,
    title: "Transparent Rental Pricing",
    desc: "Clear estimated rental breakdowns calculated upfront based on trip duration before you submit your request.",
    accent: "text-accent-yellow bg-amber-500/15",
  },
  {
    icon: MousePointerClick,
    title: "Easy Booking Process",
    desc: "Pick your vehicle, choose your dates, and send a booking request in under a minute from any device.",
    accent: "text-emerald-400 bg-emerald-500/15",
  },
  {
    icon: Headphones,
    title: "Customer Assistance",
    desc: "Direct phone and WhatsApp support from our Madhapur team for scheduling, pickups, and inquiries.",
    accent: "text-accent-red bg-red-500/15",
  },
];

export function WhyChooseSection() {
  return (
    <section className="relative border-t border-white/10 bg-transparent py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="section-eyebrow mb-4">Why TN Self Drives</span>
          <h2 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Built for Effortless{" "}
            <span className="theme-gradient-text">Freedom</span>
          </h2>
          <p className="mt-4 text-sm text-slate-400 sm:text-base">
            Everything you need for a smooth, dependable self-drive rental experience in
            Hyderabad.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {REASONS.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
            >
              <TiltCard3D className="glass-card group h-full p-6" maxTilt={8}>
                <div
                  className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${item.accent}`}
                >
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">{item.desc}</p>
              </TiltCard3D>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
