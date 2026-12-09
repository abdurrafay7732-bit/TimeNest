export default function Logo({ size = 30 }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <rect x="16" y="8" width="32" height="48" rx="16" fill="#b9a8f0" />
        <rect x="16" y="32" width="32" height="24" rx="12" fill="#f6f0df" />
        <rect x="16" y="29" width="32" height="6" fill="#c9a24d" />
        <circle cx="32" cy="32" r="7" fill="#0d1030" stroke="#c9a24d" strokeWidth="2" />
        <path d="M32 28v4l3 2" stroke="#f6f0df" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
      <span className="logo-text">TimeNest</span>
    </span>
  );
}
