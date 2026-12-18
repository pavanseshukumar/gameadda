export function HeartIcon({ filled, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.5 1.1 4.4 2.5.9-1.4 2.3-2.5 4.4-2.5 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"
        fill={filled ? "#dc2626" : "none"}
        stroke={filled ? "#dc2626" : "currentColor"}
        strokeOpacity={filled ? 1 : 0.35}
        strokeWidth="2"
      />
    </svg>
  );
}
