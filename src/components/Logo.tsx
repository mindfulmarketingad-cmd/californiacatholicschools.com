import { useId } from "react";

export function LogoMark({ size = 40 }: { size?: number }) {
  const uid = useId().replace(/:/g, "");
  const b = `ccs-b-${uid}`;
  const s = `ccs-s-${uid}`;
  const c = `ccs-c-${uid}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="logo-mark">
      <defs>
        <linearGradient id={b} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3ea2ff" />
          <stop offset="1" stopColor="#0a4fb0" />
        </linearGradient>
        <linearGradient id={s} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff73f" />
          <stop offset="1" stopColor="#ffb22e" />
        </linearGradient>
        <clipPath id={c}>
          <rect x="0" y="0" width="64" height="40" />
        </clipPath>
      </defs>
      <path d="M32 3C40 6 48 8 57 9v20c0 16-11 27-25 32C18 56 7 45 7 29V9c9-1 17-3 25-6Z" fill={`url(#${b})`} />
      <path
        d="M32 7c7 2.6 14 4.4 21 5.3V29c0 13.6-9 22.8-21 27.4C20 51.8 11 42.6 11 29V12.3c7-.9 14-2.7 21-5.3Z"
        fill="none"
        stroke="#fff"
        strokeOpacity=".35"
        strokeWidth="1.2"
      />
      <circle cx="32" cy="40" r="14" fill={`url(#${s})`} clipPath={`url(#${c})`} />
      <rect x="29.4" y="12" width="5.2" height="28" rx="1.2" fill="#fff" />
      <rect x="22" y="19" width="20" height="5.2" rx="1.2" fill="#fff" />
      <path d="M14 40.5c6-2.6 12-2.6 18 .6 6-3.2 12-3.2 18-.6v7c-6-2.6-12-2.6-18 .6-6-3.2-12-3.2-18-.6Z" fill="#fff" />
      <path d="M32 41.1v7" stroke="#0a4fb0" strokeOpacity=".35" strokeWidth="1" />
      <path d="M33.2 47.6h3.4v7.4l-1.7-1.5-1.7 1.5Z" fill="#ff0066" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark size={42} />
      <span className="wm">
        <span className="wm-name">
          California <em>Catholic</em> Schools
        </span>
        <small>Find a school near you</small>
      </span>
    </span>
  );
}
