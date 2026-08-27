type LogoProps = {
  size?: number;
  withWordmark?: boolean;
  light?: boolean; // true when placed on a dark/green background
  className?: string;
};

export default function Logo({ size = 56, withWordmark = true, light = true, className = "" }: LogoProps) {
  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="32" fill={light ? "white" : "#159f63"} />
        <path
          d="M32 14a18 18 0 0 1 17 12.1 1.5 1.5 0 0 1-2.82 1 15 15 0 0 0-25.7-5.4"
          stroke={light ? "#159f63" : "white"}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path d="M17 21v7h7" stroke={light ? "#159f63" : "white"} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        <path
          d="M32 50a18 18 0 0 1-17-12.1 1.5 1.5 0 0 1 2.82-1 15 15 0 0 0 25.7 5.4"
          stroke={light ? "#159f63" : "white"}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path d="M47 43v-7h-7" stroke={light ? "#159f63" : "white"} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {withWordmark && (
        <span
          className={`font-display tracking-wide text-xl ${light ? "text-white" : "text-brand-700"}`}
        >
          BD Fixer
        </span>
      )}
    </div>
  );
}
