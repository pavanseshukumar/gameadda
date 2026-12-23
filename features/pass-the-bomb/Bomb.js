/**
 * The bomb: a round black bomb with a lit fuse. `heat` (0–1) makes it shake
 * harder and glow red as the fuse burns; `lit` shows the spark; `exploded`
 * swaps it for a burst.
 */
export function Bomb({ heat = 0, lit = false, exploded = false, className = "" }) {
  if (exploded) {
    return (
      <svg viewBox="0 0 200 200" className={`bomb-burst ${className}`} aria-hidden="true">
        <polygon
          points="100,8 118,62 172,30 142,82 196,100 142,118 172,170 118,138 100,192 82,138 28,170 58,118 4,100 58,82 28,30 82,62"
          fill="#f97316"
        />
        <polygon points="100,40 112,78 150,60 128,92 166,100 128,108 150,140 112,122 100,160 88,122 50,140 72,108 34,100 72,92 50,60 88,78" fill="#facc15" />
        <circle cx="100" cy="100" r="22" fill="#fff7ed" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 200 200"
      className={`bomb ${lit ? "is-lit" : ""} ${className}`}
      style={{ "--heat": heat }}
      aria-hidden="true"
    >
      {/* fuse */}
      <path d="M132 52 C 146 30, 160 28, 170 18" fill="none" stroke="#a16207" strokeWidth="6" strokeLinecap="round" />
      {lit ? (
        <g className="bomb-spark">
          <circle cx="171" cy="17" r="9" fill="#facc15" />
          <circle cx="171" cy="17" r="4.5" fill="#fff" />
          <path d="M171 2 L171 9 M186 17 L179 17 M160 6 L165 11 M182 6 L177 11" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
        </g>
      ) : null}
      {/* cap */}
      <rect x="112" y="44" width="34" height="22" rx="5" transform="rotate(40 129 55)" fill="#3f3f46" />
      {/* body */}
      <circle cx="96" cy="118" r="66" className="bomb-body" />
      <ellipse cx="72" cy="92" rx="16" ry="10" transform="rotate(-35 72 92)" fill="#fff" opacity="0.22" />
    </svg>
  );
}
