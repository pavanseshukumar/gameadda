import { teamText } from "@/lib/games/core/teams";
import { selectStandings } from "@/lib/games/treasure-map/engine";

/** Everyone's points as a row of pills, leader first. */
export function Scores({ state, className = "" }) {
  return (
    <ul className={`flex flex-wrap justify-center gap-2 ${className}`} aria-label="Scores">
      {selectStandings(state).map((p) => (
        <li key={p.id} className="rounded-full bg-panel px-3 py-1 text-sm font-semibold">
          <span style={{ color: teamText(p.color) }}>{p.name}</span> <span className="tabular-nums">{p.score}</span>
        </li>
      ))}
    </ul>
  );
}

/** 83000 → "1:23". */
export function clock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
