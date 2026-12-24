interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function BrandLogo({ size = "md", showTagline = false }: BrandLogoProps) {
  const iconSize = size === "lg" ? 48 : size === "sm" ? 32 : 38;
  const textClass =
    size === "lg"
      ? "text-2xl tracking-[0.14em]"
      : size === "sm"
      ? "text-sm tracking-[0.12em]"
      : "text-base tracking-[0.12em]";

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_0_12px_rgba(56,189,248,0.45)]"
      >
        <defs>
          <linearGradient id="tnGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="#060e20" />
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          stroke="url(#tnGrad)"
          strokeWidth="2.4"
          strokeOpacity="0.85"
        />
        <path
          d="M12 39 L19 25 C21 21 25 19 31 19 H42 C46 19 49 22 51 28 L53 39"
          stroke="url(#tnGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M23 26 H43" stroke="#7dd3fc" strokeWidth="1.8" strokeOpacity="0.7" />
        <circle cx="21" cy="42" r="4.8" fill="#050a18" stroke="#f8fafc" strokeWidth="2.4" />
        <circle cx="44" cy="42" r="4.8" fill="#050a18" stroke="#f8fafc" strokeWidth="2.4" />
        <path d="M27 42 H38" stroke="#ef4444" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className={`font-display font-extrabold text-white ${textClass}`}>
          TN <span className="text-electric-400">SELF DRIVES</span>
        </span>
        {showTagline && (
          <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.26em] text-slate-400">
            Drive • Explore • Enjoy
          </span>
        )}
      </div>
    </div>
  );
}
