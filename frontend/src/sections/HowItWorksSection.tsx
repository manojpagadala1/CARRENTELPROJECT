import { motion } from "framer-motion";
import { CalendarDays, Car, CheckCircle2, Send } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: Car,
    title: "Choose Your Car",
    desc: "Browse our fleet and inspect hatchbacks, SUVs, and family vehicles in interactive 3D or studio photos.",
  },
  {
    number: "02",
    icon: CalendarDays,
    title: "Select Your Dates",
    desc: "Pick your preferred pickup & return dates and times to preview an estimated rental duration and total.",
  },
  {
    number: "03",
    icon: Send,
    title: "Submit Your Booking",
    desc: "Complete your details to receive a unique booking reference code saved securely in our system.",
  },
  {
    number: "04",
    icon: CheckCircle2,
    title: "Confirm & Enjoy",
    desc: "Our team verifies live vehicle availability, confirms your booking, and gets you on the road.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="relative overflow-hidden border-t border-white/10 bg-transparent py-24">
      <div className="pointer-events-none absolute right-0 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-electric-600/10 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="section-eyebrow mb-4">How It Works</span>
          <h2 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            From Screen to Road in{" "}
            <span className="theme-gradient-text">4 Simple Steps</span>
          </h2>
        </div>

        <div className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Connecting timeline rail (desktop) */}
          <div className="pointer-events-none absolute left-10 right-10 top-11 hidden h-[2px] bg-gradient-to-r from-electric-500/20 via-electric-400/60 to-electric-500/20 lg:block" />

          {STEPS.map((step, idx) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: idx * 0.1 }}
              className="glass-card relative p-6"
            >
              <div className="relative z-10 mb-6 flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-electric-400/40 bg-navy-900 text-electric-400 shadow-glow-sm">
                  <step.icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-2xl font-bold text-white/15">
                  {step.number}
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-white">{step.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
