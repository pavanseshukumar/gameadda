"use client";

/**
 * The names on the "poster": a star list (Star Trio) or director + star (Director's Cut).
 * `more` is how many names are still hidden; each shows as a "?" slot.
 *
 * @param {{ stars: { id: string, name: string }[], director?: string, more?: number, size?: "lg" | "sm" }} props
 */
export function Billing({ stars, director = "", more = 0, size = "lg" }) {
  const big = size === "lg";
  return (
    <div className="billing text-center">
      {director ? (
        <div className="mb-3 sm:mb-4">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-subtle">A film by</p>
          <p className={`billing-name mt-1 font-display font-bold uppercase leading-tight text-accent-2 ${big ? "text-[clamp(1.6rem,7vw,2.5rem)]" : "text-xl"}`}>{director}</p>
          <span className="billing-rule mx-auto mt-3 block" aria-hidden="true" />
        </div>
      ) : null}
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-subtle">Starring</p>
      <ul className="mt-2 flex flex-col items-center gap-1.5 sm:gap-2" aria-label="Starring">
        {stars.map((star, i) => (
          <li
            key={star.id}
            className={`billing-name font-display font-bold uppercase leading-tight ${big ? "text-[clamp(1.45rem,6.4vw,2.25rem)]" : "text-lg"} ${i === stars.length - 1 && i > 0 ? "anim-pop" : ""}`}
          >
            {star.name}
          </li>
        ))}
        {Array.from({ length: more }, (_, i) => (
          <li key={`more-${i}`} aria-hidden="true" className={`billing-slot font-display font-bold ${big ? "text-xl" : "text-base"}`}>
            ? ? ?
          </li>
        ))}
      </ul>
    </div>
  );
}
