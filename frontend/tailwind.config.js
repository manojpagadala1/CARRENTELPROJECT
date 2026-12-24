/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#04070f",
        navy: {
          950: "#050a18",
          900: "#081024",
          800: "#0d1a38",
          700: "#142650",
        },
        electric: {
          400: "#38bdf8",
          500: "#0ea5e9",
          600: "#2563eb",
          glow: "#00b4ff",
        },
        accent: {
          red: "#ef4444",
          yellow: "#f59e0b",
        },
      },
      fontFamily: {
        display: ["'Outfit'", "'Space Grotesk'", "sans-serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        glow: "0 0 40px -8px rgba(14, 165, 233, 0.45)",
        "glow-sm": "0 0 20px -6px rgba(14, 165, 233, 0.35)",
        "glow-red": "0 0 28px -8px rgba(239, 68, 68, 0.45)",
        glass: "0 20px 60px -20px rgba(0, 0, 0, 0.65)",
      },
      backgroundImage: {
        "hero-radial":
          "radial-gradient(ellipse 80% 55% at 50% 42%, rgba(14, 165, 233, 0.16), rgba(5, 10, 24, 0.92) 65%, #04070f 100%)",
        "grid-pattern":
          "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float-slow": "float 6s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
};
