/**
 * The garage from the app's icon (scripts/icons.mjs draws the icon itself). With `opening`,
 * the door starts shut and rolls up.
 */
export function GarageMark({ className = "", opening = false }) {
  return (
    <svg viewBox="70 74 372 376" className={`garage ${opening ? "garage-opening" : ""} ${className}`} aria-hidden="true">
      <g strokeWidth="52" strokeLinejoin="round">
        <path className="garage-depth" transform="translate(0 28)" d="M256 104 412 200V392H100V200Z" />
        <path className="garage-wall" d="M256 104 412 200V392H100V200Z" />
      </g>
      {/* The doorway. The nested svg crops the door as it goes up. */}
      <svg x="128" y="192" width="256" height="226" viewBox="0 0 256 226">
        <path d="M0 226V20A20 20 0 0 1 20 0H236a20 20 0 0 1 20 20V226Z" fill="#17132e" />
        <path d="M90 98v106l94-53Z" fill="#ffd21f" stroke="#ffd21f" strokeWidth="22" strokeLinejoin="round" />
        <g className="garage-door">
          <path d="M0-164H256V62H0Z" fill="#fff" />
          <path className="garage-slats" d="M0-127H256M0-90H256M0-53H256M0-16H256M0 25H256" fill="none" strokeWidth="12" />
        </g>
      </svg>
    </svg>
  );
}

/** The name as a sign: block letters seen from the side. Colours and depth: `.logo` in app/globals.css. */
export function Logo({ className = "" }) {
  return (
    <p className={`logo ${className}`}>
      <GarageMark />
      <span className="logo-name">PlayGarage</span>
    </p>
  );
}
