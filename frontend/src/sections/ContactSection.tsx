import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "../utils/constants";
import { contactSchema, type ContactFormValues } from "../utils/validation";
import { submitContactMessage } from "../services/api";

export function ContactSection() {
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { full_name: "", phone: "", email: "", subject: "", message: "" },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setApiError(null);
    try {
      await submitContactMessage(values);
      setSubmitted(true);
      reset();
    } catch (err: any) {
      setApiError(err?.message || "Unable to send message right now. Please call us directly.");
    }
  };

  return (
    <section id="contact" className="relative border-t border-white/10 bg-transparent py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <span className="section-eyebrow mb-4">Get In Touch</span>
          <h2 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Visit or Call <span className="text-electric-400">TN Self Drives</span>
          </h2>
          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            Have a question about vehicles, pickup timings, or long trips from Hyderabad?
            Reach our desk directly.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Details Card */}
          <div className="glass-panel flex flex-col justify-between gap-8 rounded-3xl p-7 lg:col-span-5">
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-2xl font-bold text-white">{BRAND.name}</h3>
                <p className="mt-1 text-xs uppercase tracking-[0.22em] text-electric-400">
                  {BRAND.tagline}
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-electric-500/15 text-electric-400">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400">
                    Pickup Location
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-white">
                    {BRAND.locationFull}
                  </p>
                  <a
                    href={BRAND.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-electric-400 hover:underline"
                  >
                    Open Google Maps <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs uppercase tracking-wider text-slate-400">
                  Direct Phone Lines
                </p>
                {BRAND.phones.map((num) => (
                  <a
                    key={num}
                    href={`tel:${num}`}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-white transition hover:border-electric-400/50 hover:bg-electric-500/10"
                  >
                    <span className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-electric-400" />
                      +91 {num}
                    </span>
                    <span className="text-[11px] font-medium text-electric-400">
                      Call Now
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <a
              href={buildWhatsAppUrl(
                "Hello TN Self Drives, I would like to inquire about renting a car."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(16,185,129,0.6)] transition hover:bg-emerald-400"
            >
              <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
            </a>
          </div>

          {/* Contact Form */}
          <div className="glass-panel rounded-3xl p-7 lg:col-span-7">
            <h3 className="font-display text-2xl font-bold text-white">Send an Inquiry</h3>
            <p className="mt-1 text-sm text-slate-400">
              Leave us a message and our team will respond on your phone or email.
            </p>

            {submitted ? (
              <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-8 text-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                <p className="font-display text-xl font-bold text-white">
                  Message Received!
                </p>
                <p className="max-w-md text-sm text-slate-300">
                  Thank you for reaching out to TN Self Drives. We have saved your inquiry
                  and will get back to you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn-secondary mt-2 !py-2 !text-xs"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label-dark">Full Name *</label>
                    <input
                      {...register("full_name")}
                      placeholder="Your name"
                      className="input-dark"
                    />
                    {errors.full_name && (
                      <p className="mt-1 text-xs text-red-400">{errors.full_name.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="label-dark">Mobile Number *</label>
                    <input
                      {...register("phone")}
                      placeholder="10-digit mobile number"
                      className="input-dark"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-400">{errors.phone.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label-dark">Email (Optional)</label>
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
                  <div>
                    <label className="label-dark">Subject</label>
                    <input
                      {...register("subject")}
                      placeholder="e.g., Weekend trip inquiry"
                      className="input-dark"
                    />
                  </div>
                </div>

                <div>
                  <label className="label-dark">Message *</label>
                  <textarea
                    {...register("message")}
                    rows={4}
                    placeholder="Share your preferred car, dates, or any questions..."
                    className="input-dark resize-none"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-red-400">{errors.message.message}</p>
                  )}
                </div>

                {apiError && (
                  <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                    {apiError}
                  </p>
                )}

                <button type="submit" disabled={isSubmitting} className="btn-primary w-full sm:w-auto">
                  <Send className="h-4 w-4" />
                  {isSubmitting ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
