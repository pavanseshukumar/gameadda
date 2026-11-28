/**
 * Per-team scoring for one round of Guess the Song: letters called and points.
 *
 * @param {{
 *   rows: { team: { id: string, name: string, color: string }, letters: number, total: number, isWinner: boolean, note?: string }[],
 * }} props
 */
export function RoundBreakdown({ rows }) {
  return (
    <div className="overflow-hidden card rounded-2xl">
      <table className="w-full table-fixed text-left">
        <caption className="sr-only">Points earned this round</caption>
        <colgroup>
          <col />
          <col className="w-20 sm:w-28" />
          <col className="w-[3.75rem] sm:w-24" />
        </colgroup>
        <thead>
          <tr className="text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-subtle sm:tracking-[0.14em]">
            <th scope="col" className="px-3 py-3 font-semibold sm:px-4">Team</th>
            <th scope="col" className="px-1.5 py-3 text-right font-semibold sm:px-2">Letters</th>
            <th scope="col" className="py-3 pl-1.5 pr-3 text-right font-semibold sm:px-4">Points</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ team, letters, total, isWinner, note }) => (
            <tr
              key={team.id}
              className="border-t border-line"
              style={isWinner ? { background: `color-mix(in oklab, ${team.color} 14%, transparent)` } : undefined}
            >
              <th scope="row" className="px-3 py-3 font-medium sm:px-4">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: team.color }} />
                  <span className="truncate">{team.name}</span>
                </span>
                {note ? <span className="mt-0.5 ml-5 block text-xs font-normal text-miss">{note}</span> : null}
              </th>
              <td className="px-1.5 py-3 text-right tabular-nums text-muted sm:px-2">{letters}</td>
              <td className="py-3 pl-1.5 pr-3 text-right font-display text-lg font-bold tabular-nums sm:px-4">{total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
