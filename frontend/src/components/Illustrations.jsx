import { useId } from 'react';

export function CapsuleArt({ className = '' }) {
  const id = useId().replace(/:/g, '');
  const stars = [[40, 60, 2], [350, 40, 1.6], [90, 330, 1.8], [360, 300, 2.2], [200, 20, 1.4], [20, 200, 1.5], [380, 170, 1.3], [300, 370, 1.5]];
  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label="A glowing digital time capsule orbited by a ring">
      <defs>
        <radialGradient id={`g${id}`} cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#6f5bb5" stopOpacity=".55" /><stop offset="1" stopColor="#0d1030" stopOpacity="0" /></radialGradient>
        <linearGradient id={`t${id}`} x1="0" x2="1"><stop offset="0" stopColor="#d5cdf5" /><stop offset="1" stopColor="#9f8cf0" /></linearGradient>
        <linearGradient id={`b${id}`} x1="0" x2="1"><stop offset="0" stopColor="#f6f0df" /><stop offset="1" stopColor="#e2d8bd" /></linearGradient>
      </defs>
      <circle cx="200" cy="200" r="190" fill={`url(#g${id})`} />
      {stars.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#f6f0df" className="twinkle" style={{ animationDelay: `${i * 0.6}s` }} />)}
      <g transform="rotate(-24 200 200)">
        <ellipse cx="200" cy="205" rx="165" ry="46" fill="none" stroke="#c9a24d" strokeOpacity=".55" strokeDasharray="3 7" strokeWidth="1.6" />
        <rect x="140" y="70" width="120" height="260" rx="60" fill={`url(#t${id})`} />
        <path d="M140 200h120v70a60 60 0 0 1-120 0z" fill={`url(#b${id})`} />
        <rect x="140" y="192" width="120" height="16" fill="#c9a24d" />
        <circle cx="200" cy="200" r="34" fill="#0d1030" stroke="#c9a24d" strokeWidth="4" />
        <path d="M200 178v22l14 9" stroke="#f6f0df" strokeWidth="4" strokeLinecap="round" fill="none" />
        <circle cx="200" cy="200" r="3" fill="#c9a24d" />
        <path d="M168 110c8-14 22-22 34-24" stroke="#fff" strokeOpacity=".6" strokeWidth="5" strokeLinecap="round" fill="none" />
        <circle cx="365" cy="205" r="7" fill="#c9a24d" />
      </g>
    </svg>
  );
}

export function EnvelopeArt({ className = '' }) {
  return (
    <svg viewBox="0 0 200 140" className={className} aria-hidden="true">
      <rect x="10" y="20" width="180" height="110" rx="10" fill="#f6f0df" />
      <path d="M10 28l90 62 90-62" fill="none" stroke="#b9a8f0" strokeWidth="3" />
      <path d="M10 126l66-52M190 126l-66-52" stroke="#d9cfae" strokeWidth="2" />
      <circle cx="100" cy="90" r="16" fill="#c9a24d" /><path d="M94 90h12M100 84v12" stroke="#7a5d1c" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function SealedArt({ className = '' }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <circle cx="100" cy="100" r="90" fill="none" stroke="#c9a24d" strokeOpacity=".4" strokeDasharray="2 8" strokeWidth="2" />
      <rect x="60" y="88" width="80" height="64" rx="12" fill="#c9a24d" />
      <path d="M78 88V70a22 22 0 0 1 44 0v18" fill="none" stroke="#f6f0df" strokeWidth="8" strokeLinecap="round" />
      <circle cx="100" cy="118" r="8" fill="#0d1030" /><rect x="97" y="120" width="6" height="16" rx="3" fill="#0d1030" />
    </svg>
  );
}
