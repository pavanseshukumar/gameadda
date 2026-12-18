"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { Countdown } from "@/components/game/Countdown";
import { SoloScore } from "@/components/game/ReadyCard";
import { GameShell } from "@/components/game/GameShell";
import { EndGameButton } from "@/components/game/EndGameButton";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon, EyeIcon, PauseIcon } from "@/components/ui/icons";
import { teamInk, teamText } from "@/lib/games/core/teams";
import { useClock } from "@/lib/games/core/useClock";
import {
  ACTIONS,
  GUESS_POINTS,
  STAGES,
  STEAL_POINTS,
  remainingMs,
  selectActiveTeam,
  selectSong,
  selectTeamSongNumber,
} from "@/lib/games/hum-it/engine";
import { SongCard } from "./SongCard";

/** @param {{ state: any, dispatch: Function }} props */
export function PlayScreen({ state, dispatch }) {
  const [confirm, setConfirm] = useState(null); // "end" | "giveUp" | null
  const [peeking, setPeeking] = useState(false);
  const team = selectActiveTeam(state);
  const song = selectSong(state);
  const solo = state.teams.length === 1;
  const { stage } = state;
  const running = stage === STAGES.RUNNING;
  const humming = running || stage === STAGES.PAUSED;
  const now = useClock(running);
  const left = remainingMs(state, now);
  const totalMs = state.settings.turnSeconds * 1000;

  const act = (type, extra) => dispatch({ type, ...extra });
  const start = () => act(ACTIONS.START, { now: Date.now() });
  const pause = () => act(ACTIONS.PAUSE, { now: Date.now() });

  // Time's up: the engine double-checks the clock, so an early tick is ignored.
  const timedOut = running && left <= 0;
  useEffect(() => {
    if (timedOut) dispatch({ type: ACTIONS.TIME_UP, now: Date.now() });
  }, [timedOut, dispatch]);

  // Pause when the tab is hidden or the screen unmounts mid-turn.
  const pauseIfRunning = useEffectEvent(() => {
    if (running) pause();
  });
  useEffect(() => {
    const onVisibility = () => document.visibilityState === "hidden" && pauseIfRunning();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      pauseIfRunning();
    };
  }, []);

  const others = state.teams.filter((t) => t.id !== team.id);
  const songLabel = `Song ${selectTeamSongNumber(state)} of ${state.settings.songsPerTeam}`;

  return (
    <GameShell
      teamColor={team.color}
      right={
        <>
          <span className="mr-0.5 whitespace-nowrap chip px-3 py-1.5 text-sm font-semibold tabular-nums">{songLabel}</span>
          <button type="button" className="btn btn-ghost h-10 px-2 text-sm sm:px-3" onClick={pause} disabled={!running} aria-label="Pause timer">
            <PauseIcon size={18} />
            <span className="hidden md:inline">Pause</span>
          </button>
          <EndGameButton onClick={() => setConfirm("end")} />
        </>
      }
    >
      {solo ? null : <Scoreboard teams={state.teams} activeTeamId={team.id} />}

      {stage === STAGES.READY ? (
        <div className="grid flex-1 place-items-center py-4 sm:py-10">
          <section className="card anim-pop w-full max-w-sm rounded-[2rem] px-5 pb-5 pt-6 text-center sm:px-8 sm:pb-8 sm:pt-8" aria-labelledby="ready-title">
            <TeamDot team={team} />
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: teamText(team.color) }}>
              {solo ? "Next hummer" : team.name}
            </p>
            <h2 id="ready-title" className="mt-1 font-display text-[1.75rem] font-bold leading-tight tracking-tight">
              Pass the phone to {solo ? "whoever hums next" : "your hummer"}
            </h2>
            <p className="mt-2 text-sm text-muted">Only the hummer looks at the next screen. Everyone else, eyes off!</p>
            <button type="button" autoFocus className="btn btn-primary mt-6 h-14 w-full text-base" onClick={() => act(ACTIONS.REVEAL)}>
              <EyeIcon size={18} /> I&rsquo;m the hummer, show me
            </button>
          </section>
        </div>
      ) : stage === STAGES.PEEK ? (
        <section className="flex flex-1 flex-col items-center justify-center py-4 text-center" aria-labelledby="peek-title">
          <h2 id="peek-title" className="sr-only">
            Your song
          </h2>
          <SongCard song={song} className="anim-pop w-full max-w-md" />
          <p className="mt-4 max-w-sm text-sm text-muted">Got the tune? Tap start, face the team, and hum. No words, no lyrics, no actions.</p>
          <button type="button" autoFocus className="btn btn-primary mt-5 h-16 w-full max-w-md text-lg" onClick={start}>
            Start humming · {state.settings.turnSeconds}s <ArrowRightIcon size={20} />
          </button>
        </section>
      ) : humming ? (
        <section className="flex flex-1 flex-col items-center text-center" aria-label="Humming">
          <div className="mt-8 flex items-center gap-4 sm:mt-14">
            <div className="scale-125 sm:scale-150">
              <Countdown remainingMs={left} totalMs={totalMs} color={team.color} paused={!running} />
            </div>
          </div>
          <h2 className="mt-8 font-display text-[clamp(2.4rem,11vw,4rem)] font-extrabold leading-none tracking-tight">
            {running ? (
              <>
                Hum <span className="text-accent-2">it!</span>
              </>
            ) : (
              "Paused"
            )}
          </h2>
          <p className="mt-2 text-muted">
            {running ? (solo ? "Everyone else, shout your guesses." : `${team.name}, shout your guesses.`) : "The clock is stopped."}
          </p>

          <div className="hum-wave mt-6" aria-hidden="true" data-on={running}>
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} style={{ animationDelay: `${(i % 5) * 110}ms` }} />
            ))}
          </div>

          {/* The hummer forgot how it goes: hold to see the song, let go to hide it. */}
          <div className="mt-6 w-full max-w-md">
            {peeking ? <SongCard song={song} className="mb-3" /> : null}
            <button
              type="button"
              className="btn btn-secondary h-11 w-full select-none text-sm [-webkit-touch-callout:none]"
              onPointerDown={() => setPeeking(true)}
              onPointerUp={() => setPeeking(false)}
              onPointerLeave={() => setPeeking(false)}
              onPointerCancel={() => setPeeking(false)}
              onContextMenu={(e) => e.preventDefault()}
              aria-label="Hold to see the song again (hummer only)"
            >
              <EyeIcon size={16} /> Hummer: hold to peek
            </button>
          </div>

          <div className="mt-auto flex w-full max-w-md flex-col gap-3 pt-6">
            {running ? null : (
              <button type="button" autoFocus className="btn btn-secondary h-14 w-full text-base" onClick={start}>
                Resume · {Math.ceil(left / 1000)}s left
              </button>
            )}
            <button type="button" className="btn btn-primary h-16 w-full text-lg" onClick={() => act(ACTIONS.GOT_IT, { now: Date.now() })}>
              They got it! +{GUESS_POINTS}
            </button>
            <button type="button" className="btn btn-ghost h-11 w-full text-sm text-muted" onClick={() => setConfirm("giveUp")}>
              Give up{solo ? "" : " and let the others steal"}
            </button>
          </div>
        </section>
      ) : (
        // Steal: every other team gets one shout.
        <section className="flex flex-1 flex-col items-center text-center" aria-labelledby="steal-title">
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-subtle">Time&rsquo;s up</p>
          <h2 id="steal-title" className="mt-2 font-display text-[clamp(2.2rem,10vw,3.5rem)] font-extrabold leading-none tracking-tight">
            Steal <span className="text-accent-2">it!</span>
          </h2>
          <p className="mt-3 max-w-sm text-muted">
            {others.length === 1 ? "The other team gets one shout." : "The other teams get one shout each."} Hummer, tap who got it right for +{STEAL_POINTS}.
          </p>
          <ul className="mt-6 grid w-full max-w-md gap-2.5">
            {others.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className="btn btn-secondary h-14 w-full justify-start gap-3 px-4 text-left"
                  onClick={() => act(ACTIONS.STEAL, { teamId: t.id })}
                >
                  <span className="size-3.5 shrink-0 rounded-full" style={{ background: t.color }} aria-hidden="true" />
                  <span className="truncate font-bold">{t.name} stole it</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-ghost mt-3 h-12 w-full max-w-md text-base" onClick={() => act(ACTIONS.STEAL, { teamId: null })}>
            Nobody got it
          </button>
        </section>
      )}

      {solo && humming ? (
        <div className="mt-4 flex justify-center">
          <SoloScore score={team.score} />
        </div>
      ) : null}

      <ConfirmDialog
        open={confirm === "giveUp"}
        title="Give up this song?"
        body={solo ? "No points, and the song is revealed." : "Your team scores nothing, and the other teams get one shout to steal it."}
        confirmLabel="Give up"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          act(ACTIONS.GIVE_UP);
        }}
      />
      <ConfirmDialog
        open={confirm === "end"}
        title="End the game?"
        body="We’ll skip to the final standings. This song won’t count."
        confirmLabel="End game"
        tone="danger"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          act(ACTIONS.END_GAME);
        }}
      />
    </GameShell>
  );
}

function TeamDot({ team }) {
  return (
    <span
      className="clay-color mx-auto grid size-16 place-items-center rounded-full font-display text-2xl font-extrabold"
      style={{ background: team.color, color: teamInk(team.color), "--tint": team.color }}
      aria-hidden="true"
    >
      {team.name.replace(/^team\s+/i, "").charAt(0).toUpperCase()}
    </span>
  );
}
