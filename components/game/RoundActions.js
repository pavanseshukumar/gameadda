"use client";

import { ArrowRightIcon, FlagIcon } from "@/components/ui/icons";
import { useTurnsLeft } from "@/lib/games/game-night/useNight";

/**
 * The buttons under a finished round: on to the next one, or finish the game. On a game
 * night the number of turns is set, so this also counts them down, and after the last
 * one the only way on is the results.
 *
 * @param {{
 *   state: { round: number, teams: any[] },
 *   onNext: () => void,
 *   onFinish: () => void,   asks first
 *   onEnd: () => void,      straight to the results
 *   loading?: boolean, loadingLabel?: string,
 * }} props
 */
export function RoundActions({ state, onNext, onFinish, onEnd, loading = false, loadingLabel = "Next round" }) {
  const left = useTurnsLeft(state.round, state.teams.length);
  return (
    <div className="relative mt-6">
      <TurnsLeft left={left} />
      <div className="flex flex-col gap-3 sm:flex-row-reverse">
        {left === 0 ? (
          <button type="button" autoFocus className="btn btn-primary h-12 text-base sm:flex-1" onClick={onEnd}>
            See results <ArrowRightIcon size={20} />
          </button>
        ) : (
          <>
            <button type="button" autoFocus className="btn btn-primary h-12 text-base sm:flex-1" onClick={onNext} disabled={loading}>
              {loading ? loadingLabel : "Next round"} <ArrowRightIcon size={20} />
            </button>
            <button type="button" className="btn btn-secondary h-12 px-8 text-base" onClick={onFinish}>
              <FlagIcon size={18} /> Finish game
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Game night's countdown line. Nothing outside one (`left` is null). */
export function TurnsLeft({ left }) {
  if (left == null) return null;
  return <p className="mb-3 text-center text-sm text-muted">{left === 0 ? "That was the last one." : left === 1 ? "One more to go." : `${left} more to go.`}</p>;
}
