export default function HeroIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 220" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* skyline */}
      <rect x="0" y="90" width="40" height="130" fill="#0c6f46" opacity="0.5" />
      <rect x="45" y="60" width="34" height="160" fill="#0f8a56" opacity="0.55" />
      <rect x="84" y="100" width="30" height="120" fill="#0c6f46" opacity="0.5" />
      <rect x="320" y="70" width="34" height="150" fill="#0f8a56" opacity="0.5" />
      <rect x="360" y="100" width="40" height="120" fill="#0c6f46" opacity="0.45" />
      {/* crane */}
      <line x1="60" y1="30" x2="60" y2="95" stroke="#08432c" strokeWidth="3" />
      <line x1="60" y1="35" x2="130" y2="35" stroke="#08432c" strokeWidth="3" />
      <line x1="60" y1="35" x2="30" y2="55" stroke="#08432c" strokeWidth="3" />
      {/* ground */}
      <ellipse cx="200" cy="212" rx="200" ry="16" fill="#0a5738" opacity="0.15" />
      {/* worker 1 - helmet + torso */}
      <g transform="translate(140,90)">
        <circle cx="20" cy="10" r="12" fill="#08432c" />
        <path d="M4 10a16 16 0 0 1 32 0z" fill="#e11d2e" />
        <rect x="6" y="24" width="28" height="46" rx="8" fill="#08432c" />
        <rect x="-2" y="30" width="14" height="34" rx="6" fill="#08432c" />
        <rect x="34" y="30" width="14" height="34" rx="6" fill="#08432c" />
      </g>
      {/* worker 2 holding blueprint */}
      <g transform="translate(190,80)">
        <circle cx="22" cy="8" r="13" fill="#0a5738" />
        <path d="M6 8a16 16 0 0 1 32 0z" fill="#e6007e" />
        <rect x="8" y="23" width="28" height="52" rx="8" fill="#0a5738" />
        <rect x="34" y="30" width="30" height="20" rx="2" fill="white" stroke="#0a5738" strokeWidth="2" />
      </g>
      {/* worker 3 */}
      <g transform="translate(250,95)">
        <circle cx="18" cy="9" r="11" fill="#08432c" />
        <path d="M4 9a14 14 0 0 1 28 0z" fill="#f5b400" />
        <rect x="5" y="22" width="26" height="42" rx="7" fill="#08432c" />
      </g>
      {/* toolbox */}
      <rect x="280" y="140" width="24" height="16" rx="2" fill="#0c6f46" />
      <rect x="286" y="132" width="12" height="10" rx="2" fill="#0c6f46" />
    </svg>
  );
}
