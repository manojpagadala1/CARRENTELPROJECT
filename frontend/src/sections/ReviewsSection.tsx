import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MessageSquareQuote, ShieldCheck, Star } from "lucide-react";
import { fetchPublishedReviews } from "../services/api";
import type { CustomerReview } from "../types";

export function ReviewsSection() {
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetchPublishedReviews()
      .then((data) => setReviews(data))
      .catch(() => setReviews([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <section className="relative border-t border-white/10 bg-transparent py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="section-eyebrow mb-4">Customer Reviews</span>
          <h2 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Verified Driver{" "}
            <span className="text-electric-400">Experiences</span>
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            We only publish genuine customer feedback approved by our team — never
            placeholder or fabricated testimonials.
          </p>
        </div>

        {!loaded ? (
          <div className="mx-auto h-36 max-w-xl animate-pulse rounded-2xl border border-white/10 bg-navy-900/40" />
        ) : reviews.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-panel mx-auto flex max-w-2xl flex-col items-center gap-4 rounded-3xl p-10 text-center"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-electric-500/15 text-electric-400">
              <MessageSquareQuote className="h-7 w-7" />
            </span>
            <h3 className="font-display text-2xl font-bold text-white">
              Genuine Reviews Coming Soon
            </h3>
            <p className="max-w-lg text-sm leading-relaxed text-slate-400">
              Verified customer reviews will appear here as soon as real trip feedback is
              collected and approved from the TN Self Drives Admin Dashboard.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-4 py-1.5 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-4 w-4" /> Zero Fake Testimonials Policy
            </div>
          </motion.div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((rev, idx) => (
              <motion.div
                key={rev.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className="glass-card flex flex-col justify-between p-6"
              >
                <div>
                  <div className="mb-3 flex items-center gap-1">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < rev.rating
                            ? "fill-accent-yellow text-accent-yellow"
                            : "text-slate-600"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                  <div>
                    <p className="font-semibold text-white">{rev.customer_name}</p>
                    <p className="text-slate-400">
                      {rev.vehicle_name || rev.trip_label || "Verified Driver"}
                    </p>
                  </div>
                  {rev.is_verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                      <ShieldCheck className="h-3 w-3" /> Verified
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
