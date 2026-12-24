import { rankTeams, teamFill, teamInk } from "@/lib/games/core/teams";

/**
 * Team scoreboard.
 *  - variant "strip": compact horizontal cards for the gameplay header.
 *  - variant "ranked": sorted leaderboard for round/final results.
 *
 * @param {{
 *   teams: { id: string, name: string, color: string, score: number }[],
 *   activeTeamId?: string | null,
 *   roundPoints?: Record<string, number>,
 *   variant?: "strip" | "ranked",
 *   gainedLabel?: string,   what `roundPoints` were for, in the ranked list
 * }} props
 */
export function Scoreboard({ teams, activeTeamId = null, roundPoints = {}, variant = "strip", gainedLabel = "this round" }) {
  if (variant === "ranked") return <RankedScoreboard teams={teams} roundPoints={roundPoints} gainedLabel={gainedLabel} />;
  // Solo: one card saying "You · 0" adds nothing; the turn row shows the score instead
  // (<TurnIndicator solo />).
  if (teams.length === 1) return null;

  const n = teams.length;
  // Every team stays visible, no sideways scrolling:
  //   phones:  2–3 teams → one row · 4 → 2×2 · 5–6 → two rows of 3
  //   tablets: up to 4 in one row · 5–6 → two rows of 3
  //   desktop: one row
  const columns = {
    "--cols-base": n <= 3 ? n : n === 4 ? 2 : 3,
    "--cols-md": n <= 4 ? n : Math.ceil(n / 2),
    "--cols-lg": n,
  };

  return (
    <ol
      aria-label="Scoreboard"
      className="grid grid-cols-[repeat(var(--cols-base),minmax(0,1fr))] gap-2 sm:grid-cols-[repeat(var(--cols-md),minmax(0,1fr))] sm:gap-2.5 lg:grid-cols-[repeat(var(--cols-lg),minmax(0,1fr))]"
      style={columns}
    >
      {teams.map((team) => {
        const active = team.id === activeTeamId;
        const gained = roundPoints[team.id] ?? 0;
        return (
          <li
            key={team.id}
            aria-current={active ? "true" : undefined}
            className={`min-w-0 rounded-xl px-2.5 py-1.5 transition-colors duration-300 sm:px-3.5 sm:py-3 ${active ? "" : "box bg-panel"}`}
            // The team whose turn it is: a solid block of its colour.
            style={active ? { background: teamFill(team.color), color: teamInk(team.color) } : undefined}
          >
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <span className="size-2 shrink-0 rounded-full sm:size-2.5" style={{ background: active ? "currentColor" : team.color }} />
              <span className={`min-w-0 flex-1 truncate text-xs sm:text-sm ${active ? "font-medium" : "font-medium text-muted"}`}>
                {/* Phones: drop a leading "Team " so the distinctive part of the name fits. */}
                <span className="sm:hidden" aria-hidden="true">
                  {team.name.replace(/^team\s+(?=\S)/i, "")}
                </span>
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">{team.name}</span>
              </span>
              {active ? (
                <span
                  className="hidden shrink-0 rounded-md border-2 border-current px-1.5 text-xs font-semibold sm:inline"
                >
                  Turn
                </span>
              ) : null}
            </div>
            <div className="mt-0.5 flex min-w-0 items-baseline justify-between gap-1.5 sm:mt-1">
              <span key={team.score} className="anim-pop font-display text-base font-semibold tabular-nums tracking-tight sm:text-xl">
                {team.score}
              </span>
              {gained > 0 ? (
                <span className={`truncate text-xs font-medium tabular-nums sm:text-xs ${active ? "" : "text-hit"}`} title="Letter points this round">
                  +{gained}
                </span>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function RankedScoreboard({ teams, roundPoints, gainedLabel }) {
  const ranked = rankTeams(teams);
  const top = Math.max(1, ...teams.map((team) => team.score));

  return (
    <ol aria-label="Standings" className="flex flex-col gap-2">
      {ranked.map((team, index) => {
        const gained = roundPoints[team.id] ?? 0;
        const tiedWithPrevious = index > 0 && ranked[index - 1].score === team.score;
        return (
          <li
            key={team.id}
            className="anim-rise relative overflow-hidden card rounded-2xl px-4 py-3.5"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 transition-[width] duration-700"
              style={{
                width: `${(team.score / top) * 100}%`,
                background: `color-mix(in oklab, ${team.color} 24%, transparent)`,
              }}
            />
            <div className="relative flex items-center gap-3">
              <span className="w-6 text-center font-display text-base font-semibold text-subtle tabular-nums">
                {tiedWithPrevious ? "=" : index + 1}
              </span>
              <span className="size-3 shrink-0 rounded-full" style={{ background: team.color }} />
              {/* Phones: round gain sits under the name so the name gets the full width. */}
              <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:gap-3">
                <span className="min-w-0 break-words font-medium leading-tight sm:flex-1">{team.name}</span>
                {gained > 0 ? (
                  <span className="text-xs font-medium text-hit tabular-nums sm:rounded-full sm:bg-hit/15 sm:px-2 sm:py-0.5">
                    +{gained}
                    <span className="sm:hidden"> {gainedLabel}</span>
                  </span>
                ) : null}
              </span>
              <span className="shrink-0 text-right font-display text-xl font-semibold tabular-nums">{team.score}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
