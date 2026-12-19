"use client";

import { useEffect, useRef, useState } from "react";
import { EndGameButton } from "@/components/game/EndGameButton";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ACTIONS, PEGS, PHASES, guessesLeft, levelOf, marks, selectLastRound, selectPlayer, selectTurnPlayer } from "@/lib/games/code-breaker/engine";
import { Clues, Peg } from "./Peg";

/** The board: the hidden code, every guess so far with its clues, and the row being built. */
export function BoardScreen({ state, dispatch }) {
  const [confirm, setConfirm] = useState(null); // "end" | "giveUp"
  const level = levelOf(state.settings);
  const playing = state.phase === PHASES.PLAY;
  const turn = selectTurnPlayer(state);
  const last = state.phase === PHASES.REVEAL ? selectLastRound(state) : null;
  const cracker = last?.crackerId ? selectPlayer(state, last.crackerId) : null;
  const solo = state.players.length === 1;
  const race = state.settings.mode === "race";
  const lastRound = state.round >= state.settings.rounds;

  // The row being built, tagged with the guess it's for (so it clears after each guess).
  const [draft, setDraft] = useState({ key: null, pegs: [] });
  const key = `${state.round}:${state.guesses.length}`;
  const pegs = draft.key === key ? draft.pegs : [];
  const row = Array.from({ length: level.length }, (_, i) => pegs[i] ?? null);
  const full = row.every((p) => p != null);

  const add = (e) => {
    const peg = Number(e.currentTarget.dataset.peg);
    const next = [...row];
    const hole = next.indexOf(null);
    if (hole < 0) return;
    next[hole] = peg;
    setDraft({ key, pegs: next });
  };
  const clearAt = (e) => {
    const i = Number(e.currentTarget.dataset.slot);
    const next = [...row];
    next[i] = null;
    setDraft({ key, pegs: next });
  };
  const submit = () => {
    if (!full) return;
    dispatch({ type: ACTIONS.GUESS, pegs: row });
  };

  // Keep the newest guess in view.
  const endRef = useRef(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [state.guesses.length, state.phase]);

  return (
    <GameShell teamColor={turn?.color ?? cracker?.color} right={<EndGameButton onClick={() => setConfirm("end")} />}>
      <section className="pt-2 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          Code {state.round} of {state.settings.rounds} · {level.label}
        </p>
        <div className="mt-3 flex justify-center gap-2" aria-label={last ? "The code" : "The secret code"}>
          {(last ? last.code : state.code).map((c, i) => (
            <Peg key={i} index={c} hidden={!last} size="lg" className={last ? "anim-rise" : ""} />
          ))}
        </div>
        {last ? (
          <h1 className="anim-rise mt-3 font-display text-[clamp(1.6rem,7vw,2.4rem)] font-extrabold leading-tight tracking-tight">
            {last.cracked ? (
              cracker ? (
                <>
                  <span style={{ color: cracker.color }}>{cracker.name}</span> cracked it!
                </>
              ) : (
                `Cracked in ${last.used}!`
              )
            ) : (
              "The code wins this one"
            )}
          </h1>
        ) : (
          <p className="mt-3 text-sm font-semibold text-muted">
            {race && turn ? (
              <>
                <span style={{ color: turn.color }}>{turn.name}</span>’s guess ·{" "}
              </>
            ) : null}
            {guessesLeft(state)} {guessesLeft(state) === 1 ? "guess" : "guesses"} left
          </p>
        )}
      </section>

      <ol className="code-board mt-4 flex flex-col gap-1.5 rounded-[1.5rem] p-2.5" aria-label="Guesses">
        {state.guesses.map((g, i) => {
          const who = g.playerId ? selectPlayer(state, g.playerId) : null;
          return (
            <li key={i} className="code-row flex items-center justify-between gap-2 rounded-2xl px-2.5 py-1.5">
              <span className="w-5 text-right text-xs font-bold text-subtle tabular-nums">{i + 1}</span>
              {who ? <span className="size-2.5 shrink-0 rounded-full" style={{ background: who.color }} title={who.name} aria-label={who.name} /> : null}
              <span className="flex gap-1">
                {marks(state.code, g.pegs).map((m, j) => (
                  <Peg key={j} index={g.pegs[j]} size="sm" mark={m} />
                ))}
              </span>
              <span className="ml-auto">
                <Clues exact={g.exact} near={g.near} length={level.length} />
              </span>
            </li>
          );
        })}
        {!state.guesses.length ? <li className="px-2 py-3 text-center text-sm text-subtle">No guesses yet. Make a row below.</li> : null}
        <li ref={endRef} aria-hidden="true" />
      </ol>

      <div className="dock mt-4">
        {playing ? (
          <>
            <div className="flex items-center justify-center gap-2" aria-label="Your guess">
              {row.map((p, i) => (
                <button key={i} type="button" data-slot={i} onClick={clearAt} disabled={p == null} className="rounded-full" aria-label={p == null ? `Spot ${i + 1}: empty` : `Spot ${i + 1}: ${PEGS[p].name}, tap to clear`}>
                  <Peg index={p} size="lg" />
                </button>
              ))}
            </div>
            <div className="mx-auto mt-3 flex max-w-md justify-center gap-1.5" aria-label="Colours">
              {PEGS.slice(0, level.colors).map((peg, i) => (
                <button key={i} type="button" data-peg={i} onClick={add} disabled={full || (!level.repeats && row.includes(i))} className="code-key min-w-0 max-w-12 flex-1 rounded-full p-0.5" aria-label={`Add ${peg.name}`}>
                  <Peg index={i} size="fill" />
                </button>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <button type="button" className="btn btn-ghost h-14 px-4 text-sm" onClick={() => setConfirm("giveUp")}>
                {race ? "Skip code" : "Reveal"}
              </button>
              <button type="button" className="btn btn-primary h-14 flex-1 text-base" disabled={!full} onClick={submit}>
                Guess
              </button>
            </div>
          </>
        ) : (
          <button type="button" autoFocus className="btn btn-primary h-14 w-full text-base" onClick={() => dispatch({ type: ACTIONS.NEXT_ROUND, random: Math.random() })}>
            {lastRound ? "Final results" : "Next code"} <ArrowRightIcon size={20} />
          </button>
        )}
      </div>

      {!solo && race && !playing ? (
        <ul className="mt-3 flex flex-wrap justify-center gap-2" aria-label="Codes cracked">
          {state.players.map((p) => (
            <li key={p.id} className="rounded-full bg-panel px-3 py-1 text-sm font-bold shadow-sm">
              <span style={{ color: p.color }}>{p.name}</span> <span className="tabular-nums">{p.wins}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <ConfirmDialog
        open={confirm != null}
        title={confirm === "end" ? "End the game?" : race ? "Skip this code?" : "Reveal the code?"}
        body={confirm === "end" ? "The codes cracked so far stand." : "Nobody gets this one. The code will be shown."}
        confirmLabel={confirm === "end" ? "End game" : race ? "Skip" : "Reveal"}
        tone="danger"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const which = confirm;
          setConfirm(null);
          dispatch({ type: which === "end" ? ACTIONS.END_GAME : ACTIONS.GIVE_UP });
        }}
      />
    </GameShell>
  );
}
