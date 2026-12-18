/** Shown behind a school photo, and in its place when there is none. */
export function Tile() {
  return (
    <span className="tile" aria-hidden="true">
      <svg viewBox="0 0 48 48">
        <path d="M24 5 42 14v4H6v-4L24 5Z" fill="#2b90ff" />
        <rect x="9" y="20" width="5" height="16" fill="#0b5fc2" />
        <rect x="21.5" y="20" width="5" height="16" fill="#0b5fc2" />
        <rect x="34" y="20" width="5" height="16" fill="#0b5fc2" />
        <rect x="6" y="37" width="36" height="5" rx="1" fill="#ff0066" />
        <rect x="22.7" y="7" width="2.6" height="9" fill="#fff73f" />
        <rect x="20.5" y="9.2" width="7" height="2.4" fill="#fff73f" />
      </svg>
    </span>
  );
}
