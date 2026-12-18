export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 4 56 13v17c0 15.5-10.3 25.8-24 30-13.7-4.2-24-14.5-24-30V13L32 4Z" fill="#2b90ff" />
      <path d="M32 4 56 13v17c0 15.5-10.3 25.8-24 30V4Z" fill="#0b5fc2" />
      <rect x="28.5" y="14" width="7" height="32" rx="2" fill="#fff" />
      <rect x="20" y="22" width="24" height="7" rx="2" fill="#fff" />
      <path d="M14 50h36" stroke="#fff73f" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M18 54.5h28" stroke="#ffcc55" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="9.5" r="2.2" fill="#ff0066" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span className="wm">
        California Catholic Schools
        <small>Find a school near you</small>
      </span>
    </span>
  );
}
