/**
 * The "we've moved" picture: someone runs along the progress bar to the flag, carrying the
 * games in a box. Same flat figures and colours as the hub's drawings (components/hub/GameArt.js).
 * The movement, and how long it takes, is in app/globals.css under "Moving day".
 */

/** Drawn hanging straight down from the hip; CSS swings the thigh and bends the knee. */
function Leg({ className }) {
  return (
    <g className={`run-thigh ${className}`}>
      <path d="M46 78V100" />
      <path className="run-shin" d="M46 100V122H53" />
    </g>
  );
}

export function Runner() {
  return (
    <div className="run" aria-hidden="true">
      <div className="run-lane">
        <svg viewBox="0 0 120 130" className="run-person">
          <g fill="none" stroke="var(--runner)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
            <g className="run-far">
              <Leg className="run-second" />
            </g>
            <g className="run-body">
              <g className="run-things">
                <g transform="rotate(-10 78 36)">
                  <rect x="70" y="24" width="17" height="24" rx="3" fill="#fff" stroke="none" />
                  <path d="M75 31v10l8-5z" fill="#6a3df0" stroke="none" />
                </g>
                <g transform="rotate(14 98 38)">
                  <rect x="89" y="29" width="18" height="18" rx="4" fill="#8bd7ff" stroke="none" />
                  <path d="M94 34h.1M102 42h.1M98 38h.1" stroke="#17132e" strokeWidth="3.6" />
                </g>
              </g>
              <path d="M46 78 57 52" strokeWidth="19" />
              <circle cx="62" cy="25" r="13" fill="var(--runner)" stroke="none" />
              <rect x="70" y="46" width="42" height="32" rx="4" fill="#ff6d4d" stroke="none" />
              <path d="M70 52a6 6 0 0 1 6-6h30a6 6 0 0 1 6 6v2H70z" fill="#d94a2c" stroke="none" />
              <path d="M57 53 61 72 80 74" strokeWidth="9" />
            </g>
            <Leg className="run-first" />
          </g>
        </svg>
      </div>
      <svg viewBox="0 0 40 90" className="run-flag">
        <path d="M7 90V6" stroke="var(--runner)" strokeWidth="7" strokeLinecap="round" />
        <path d="M10 7H38L31 22 38 37H10Z" fill="#6a3df0" stroke="#6a3df0" strokeWidth="3" strokeLinejoin="round" />
        <path d="M17 15v14l11-7z" fill="#fff" />
      </svg>
      <div className="run-track">
        <div className="run-fill" />
      </div>
    </div>
  );
}
