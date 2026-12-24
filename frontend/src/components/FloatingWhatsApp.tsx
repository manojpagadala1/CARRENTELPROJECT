import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "../utils/constants";

export function FloatingWhatsApp() {
  return (
    <a
      href={buildWhatsAppUrl(
        "Hello TN Self Drives! I am interested in renting a self-drive car in Hyderabad."
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/90 px-4 py-3 text-xs font-semibold text-white shadow-[0_10px_30px_-5px_rgba(16,185,129,0.5)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-emerald-500"
    >
      <MessageCircle className="h-4 w-4" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
