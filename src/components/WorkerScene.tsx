type Variant = "team" | "electrician" | "mechanic";

const PALETTES: Record<Variant, { bg: string; accent: string }> = {
  team: { bg: "#159f63", accent: "#f5b400" },
  electrician: { bg: "#0f8a56", accent: "#e6007e" },
  mechanic: { bg: "#0c6f46", accent: "#e11d2e" },
};

export default function WorkerScene({ variant, className = "" }: { variant: Variant; className?: string }) {
  const { bg, accent } = PALETTES[variant];
  return (
    <svg viewBox="0 0 400 220" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect width="400" height="220" fill={bg} />
      <circle cx="340" cy="40" r="60" fill="white" opacity="0.06" />
      <circle cx="40" cy="190" r="90" fill="white" opacity="0.06" />

      {variant === "team" && (
        <g transform="translate(90,60)">
          {[0, 60, 120].map((dx, i) => (
            <g key={i} transform={`translate(${dx},${i === 1 ? -8 : 0})`}>
              <circle cx="20" cy="10" r="13" fill="#08432c" />
              <path d="M4 10a16 16 0 0 1 32 0z" fill={i === 1 ? accent : "#f5b400"} />
              <rect x="4" y="24" width="32" height="50" rx="9" fill="#0a5738" />
            </g>
          ))}
        </g>
      )}

      {variant === "electrician" && (
        <g transform="translate(150,50)">
          <rect x="-10" y="10" width="70" height="90" rx="6" fill="#08432c" />
          <circle cx="25" cy="-8" r="14" fill="#08432c" />
          <path d="M8 -8a17 17 0 0 1 34 0z" fill={accent} />
          <rect x="55" y="30" width="26" height="40" rx="4" fill="white" opacity="0.85" />
          <circle cx="68" cy="50" r="4" fill={accent} />
        </g>
      )}

      {variant === "mechanic" && (
        <g transform="translate(140,55)">
          <rect x="0" y="20" width="120" height="65" rx="8" fill="#08432c" opacity="0.85" />
          <circle cx="30" cy="0" r="13" fill="#08432c" />
          <path d="M14 0a16 16 0 0 1 32 0z" fill={accent} />
          <rect x="10" y="14" width="40" height="55" rx="8" fill="#0a5738" />
          <circle cx="95" cy="70" r="18" fill="none" stroke={accent} strokeWidth="5" />
          <circle cx="95" cy="70" r="4" fill={accent} />
        </g>
      )}
    </svg>
  );
}
