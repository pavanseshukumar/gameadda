"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { GameShell } from "@/components/game/GameShell";
import { EndGameButton } from "@/components/game/EndGameButton";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { PauseIcon } from "@/components/ui/icons";
import {
  ACTIONS,
  PHASES,
  alivePlayers,
  burnt,
  selectChallenge,
  selectPlayer,
  selectStarter,
} from "@/lib/games/pass-the-bomb/engine";
import { packLabel } from "@/lib/games/pass-the-bomb/challenges";
import { Bomb } from "./Bomb";
import { Lives } from "./Lives";
import { useBombSound } from "./useBombSound";

/** No tapping Pass again for this long, so nobody fakes a pass. */
const PASS_COOLDOWN_MS = 900;

/** @param {{ state: any, dispatch: Function }} props */
export function PlayScreen({ state, dispatch }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [cooling, setCooling] = useState(false);
  // A false (or real) alarm: the bomb shakes, glows red, the screen flashes and the
  // phone buzzes for a moment at random times. It has nothing to do with how much
  // fuse is left, so nobody can read the bang off the screen.
  const [scare, setScare] = useState(false);
  const sound = useBombSound(state.settings.sound);
  const ticking = state.phase === PHASES.TICKING;
  const paused = state.phase === PHASES.PAUSED;
  const boom = state.phase === PHASES.BOOM;
  const starter = selectStarter(state);
  const challenge = selectChallenge(state);
  const lastLoser = state.history.at(-1);

  const light = () => {
    sound.unlock();
    dispatch({ type: ACTIONS.LIGHT, now: Date.now(), random: Math.random() });
  };
  const resume = () => {
    sound.unlock();
    dispatch({ type: ACTIONS.RESUME, now: Date.now() });
  };
  const pause = () => dispatch({ type: ACTIONS.PAUSE, now: Date.now() });
  const pass = () => {
    if (cooling) return;
    dispatch({ type: ACTIONS.PASS });
    setCooling(true);
  };

  useEffect(() => {
    if (!cooling) return;
    const timer = setTimeout(() => setCooling(false), PASS_COOLDOWN_MS);
    return () => clearTimeout(timer);
  }, [cooling]);

  // The fuse: one timer for the bang, and a tick loop that speeds up as it burns.
  // The only honest cue is the ticking, and it's jittery enough that it can't be counted.
  const explodesAt = ticking ? state.fuse.explodesAt : null;
  const onTick = useEffectEvent(() => {
    const h = burnt(state, Date.now());
    sound.tick(scare ? 1 : h, scare);
    return scare ? 1 : h;
  });
  useEffect(() => {
    if (!explodesAt) return;
    const bang = setTimeout(() => dispatch({ type: ACTIONS.EXPLODE, now: Date.now() }), Math.max(0, explodesAt - Date.now()));
    let timer;
    const loop = () => {
      const h = onTick();
      // 650ms between ticks at the start, down to ~140ms, give or take 20%.
      const gap = (650 - 510 * h ** 1.4) * (0.8 + Math.random() * 0.4);
      timer = setTimeout(loop, Math.max(110, gap));
    };
    loop();
    return () => {
      clearTimeout(bang);
      clearTimeout(timer);
    };
  }, [explodesAt, dispatch]);

  // Alarms at random: every 3–9s there's an even-ish chance of a 0.7–2s scare.
  // Some rounds get several, some none, and the real bang can come with no warning.
  useEffect(() => {
    if (!explodesAt) return;
    let timer;
    const calm = () => {
      setScare(false);
      timer = setTimeout(maybeScare, 3000 + Math.random() * 6000);
    };
    const maybeScare = () => {
      if (Math.random() < 0.55) {
        setScare(true);
        timer = setTimeout(calm, 700 + Math.random() * 1300);
      } else calm();
    };
    calm();
    return () => {
      clearTimeout(timer);
      setScare(false);
    };
  }, [explodesAt]);

  // The bang.
  const seq = state.lastEvent?.seq;
  const boomedRef = useRef(seq);
  useEffect(() => {
    if (state.lastEvent?.type === "boom" && boomedRef.current !== seq) sound.boom();
    boomedRef.current = seq;
  }, [seq, state.lastEvent?.type, sound]);

  // Pause when the tab is hidden or the screen unmounts mid-fuse.
  const pauseIfTicking = useEffectEvent(() => {
    if (ticking) pause();
  });
  useEffect(() => {
    const onVisibility = () => document.visibilityState === "hidden" && pauseIfTicking();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      pauseIfTicking();
    };
  }, []);

  const alarm = ticking && scare;

  return (
    <GameShell
      teamColor="#dc2626"
      right={
        <>
          <span className="mr-0.5 whitespace-nowrap chip px-3 py-1.5 text-sm font-semibold tabular-nums">Round {state.round}</span>
          <button type="button" className="btn btn-ghost h-10 px-2 text-sm sm:px-3" onClick={pause} disabled={!ticking} aria-label="Pause the bomb">
            <PauseIcon size={18} />
            <span className="hidden md:inline">Pause</span>
          </button>
          <EndGameButton onClick={() => setConfirmEnd(true)} />
        </>
      }
    >
      {ticking ? (
        // The live bomb: the challenge, the bomb, and one giant Pass button.
        <section className={`bomb-stage relative flex flex-1 flex-col items-center text-center ${alarm ? "is-hot" : ""}`} aria-live="off">
          <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-subtle">{packLabel(state.challengeId)}</p>
          <h1 className="mt-2 max-w-xl font-display text-[clamp(1.8rem,8vw,3.25rem)] font-extrabold leading-[1.05] tracking-tight">{challenge}</h1>
          <Bomb heat={alarm ? 1 : 0} lit className="mt-4 w-[min(52vw,15rem)] sm:mt-6" />
          <p className="mt-2 text-sm font-semibold tabular-nums text-muted">
            {state.passes} {state.passes === 1 ? "pass" : "passes"}
          </p>
          <button
            type="button"
            className="btn btn-primary bomb-pass mt-4 w-full max-w-md flex-col gap-0.5 py-5 sm:mt-6"
            onClick={pass}
            disabled={cooling}
            aria-label="Answered: pass the bomb"
          >
            <span className="font-display text-3xl font-extrabold">Pass!</span>
            <span className="text-sm font-semibold opacity-85">Say your answer, tap, hand it on</span>
          </button>
          <p className="mt-3 text-xs text-subtle">Repeated or no answer? The group says &ldquo;Nope!&rdquo; and you keep it.</p>
        </section>
      ) : boom ? (
        <section className="flex flex-1 flex-col items-center text-center" aria-live="assertive">
          <Bomb exploded className="anim-pop w-[min(56vw,15rem)]" />
          <h1 className="mt-2 font-display text-[clamp(3rem,16vw,5.5rem)] font-extrabold leading-none tracking-tight text-accent-2">BOOM!</h1>
          <p className="mt-2 text-muted">
            After {state.passes} {state.passes === 1 ? "pass" : "passes"}. Who was holding it?
          </p>
          <ul className="mt-5 grid w-full max-w-md grid-cols-2 gap-2.5">
            {alivePlayers(state).map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="btn btn-secondary h-14 w-full justify-start gap-2.5 px-3 text-left"
                  onClick={() => dispatch({ type: ACTIONS.LOSER, playerId: p.id, random: Math.random() })}
                >
                  <span className="size-3 shrink-0 rounded-full" style={{ background: p.color }} aria-hidden="true" />
                  <span className="truncate font-bold">{p.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        // Armed (before the fuse is lit) or paused.
        <section className="flex flex-1 flex-col items-center text-center">
          {paused ? (
            <>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-subtle">Paused</p>
              <h1 className="mt-2 font-display text-[clamp(1.8rem,8vw,3rem)] font-extrabold leading-tight tracking-tight">The fuse is on hold</h1>
              <p className="mt-2 text-muted">Hand the phone back to whoever had it, then carry on.</p>
              <Bomb lit={false} className="mt-6 w-[min(44vw,12rem)]" />
              <button type="button" autoFocus className="btn btn-primary mt-6 h-16 w-full max-w-md text-lg" onClick={resume}>
                Relight the fuse
              </button>
            </>
          ) : (
            <>
              {lastLoser ? (
                <p className="text-sm font-semibold text-accent-2">
                  {selectPlayer(state, lastLoser.playerId)?.name} lost a life{selectPlayer(state, lastLoser.playerId)?.lives === 0 ? " and is out!" : "."}
                </p>
              ) : null}
              <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-subtle">Round {state.round}</p>
              <h1 className="mt-2 font-display text-[clamp(1.9rem,8vw,3.25rem)] font-extrabold leading-tight tracking-tight">
                <span style={{ color: starter?.color }}>{starter?.name}</span> starts
              </h1>
              <p className="mt-2 max-w-md text-muted">
                Hold the phone. The challenge shows when the fuse is lit. Answer, tap Pass, hand it to your left.
              </p>
              <Bomb className="mt-5 w-[min(44vw,12rem)]" />
              <button type="button" autoFocus className="btn btn-primary mt-6 h-16 w-full max-w-md text-lg" onClick={light}>
                Light the fuse
              </button>
              <Lives players={state.players} maxLives={state.settings.lives} highlightId={lastLoser?.playerId} className="mt-6 w-full max-w-xl text-left" />
            </>
          )}
        </section>
      )}

      <ConfirmDialog
        open={confirmEnd}
        title="End the game?"
        body="Whoever has the most lives left wins."
        confirmLabel="End game"
        tone="danger"
        onCancel={() => setConfirmEnd(false)}
        onConfirm={() => {
          setConfirmEnd(false);
          dispatch({ type: ACTIONS.END_GAME });
        }}
      />
    </GameShell>
  );
}
