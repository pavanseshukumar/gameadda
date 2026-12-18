"use client";

import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon, RefreshIcon } from "@/components/ui/icons";
import { CLIP_SECONDS, LISTEN_TIERS } from "@/lib/games/tune-in/engine";
import { teamInk } from "@/lib/games/core/teams";

/**
 * The song's play/pause control: a full-width bar whose fill shows how far the clip
 * has played (the faint fill: heard in earlier plays; ticks: where the prize drops).
 * Pressing play while the turn is ready (or paused) calls `onStart` and starts the
 * song in the same tap (phones only let audio start from a tap), so the clock and
 * the music begin together.
 *
 * With `onPause` (Tune In), pausing stops the song and the clock together. Without
 * it (the music quizzes, which have no pause), the bar plays and pauses the song
 * only and the clock keeps going. "Replay song" starts the clip again from the top.
 * Reports how far into the clip it has got through `onHeard`.
 *
 * @param {{
 *   src: string,
 *   running: boolean,          the turn clock is running
 *   canStart: boolean,         the turn can be started (or resumed) by pressing play
 *   notStarted?: boolean,      nothing played yet this turn (default: not running)
 *   onStart: () => void,
 *   onPause?: () => void,      pause the clock too
 *   toggleRef?: { current: ((force?: boolean) => void) | null },   lets the screen press it (Enter, resuming after a dialog)
 *   startRef?: { current: ((force?: boolean) => void) | null },    the same, by its older name
 *   heardSeconds: number,
 *   color: string,
 *   onHeard: (seconds: number) => void,
 * }} props
 */
export function ClipPlayer({ src, running, canStart, notStarted = !running, onStart, onPause, toggleRef, startRef, heardSeconds, color, onHeard }) {
  const enabled = running || canStart;
  const clockLinked = typeof onPause === "function";
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);

  // The turn stopped (paused, time up, round over): stop the music with it.
  useEffect(() => {
    if (!running) audioRef.current?.pause();
  }, [running]);

  // A new song: start from the top.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
  }, [src]);

  const play = async (fromStart = false) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fromStart || audio.ended || audio.currentTime >= audio.duration - 0.2) audio.currentTime = 0;
    try {
      setFailed(false);
      setEnded(false);
      await audio.play();
    } catch {
      setFailed(true);
    }
  };

  // `force`: the screen resuming after its own hold (a confirm dialog), when the button itself is off.
  const toggle = (force = false) => {
    if (!enabled && !force) return;
    const audio = audioRef.current;
    if (running) {
      if (clockLinked) {
        // Pause: the song and the clock stop together.
        audio?.pause();
        onPause();
      } else if (audio && !audio.paused) audio.pause();
      else play();
      return;
    }
    onStart();
    play();
  };

  // Let the screen press the same button (the Enter or Space key counts as a tap).
  useEffect(() => {
    if (toggleRef) toggleRef.current = toggle;
    if (startRef) startRef.current = toggle;
    return () => {
      if (toggleRef) toggleRef.current = null;
      if (startRef) startRef.current = null;
    };
  });

  const progress = Math.min(1, position / CLIP_SECONDS);
  const heard = Math.min(1, heardSeconds / CLIP_SECONDS);
  const showPause = clockLinked ? running : playing;
  const label = running
    ? clockLinked
      ? "Pause"
      : playing
        ? "Pause song"
        : "Play song"
    : notStarted
      ? "Play"
      : "Resume";
  const caption = running
    ? ended
      ? "Song over · the clock is still running"
      : !clockLinked
        ? playing
          ? "Playing · the clock keeps running"
          : "Song paused · the clock keeps running"
        : playing
          ? "Playing · pause stops the clock too"
          : "Loading the song…"
    : notStarted
      ? "Tap to play · the clock starts with the song"
      : "Paused · points frozen, you can still answer";
  const ink = teamInk(color);

  return (
    <div className="w-full">
      <audio
        ref={audioRef}
        src={src}
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setEnded(true);
        }}
        onError={() => setFailed(true)}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          setPosition(t);
          onHeard(Math.floor(t));
        }}
      />

      <button
        type="button"
        onClick={() => toggle()}
        disabled={!enabled}
        aria-label={
          running
            ? clockLinked
              ? "Pause the song and the clock"
              : playing
                ? "Pause the song"
                : "Play the song"
            : notStarted
              ? "Play the song and start the clock"
              : "Resume the song and the clock"
        }
        className="press relative flex h-20 w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-edge shadow-md disabled:opacity-50 sm:h-24 lg:h-28"
        style={{ background: color, color: ink }}
      >
        {/* The clip so far: faint for earlier plays, solid for this one. */}
        <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-black/10" style={{ width: `${heard * 100}%` }} />
        <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-black/20 transition-[width] duration-300 ease-linear" style={{ width: `${progress * 100}%` }} />
        {LISTEN_TIERS.filter(([upTo]) => Number.isFinite(upTo)).map(([upTo]) => (
          <span key={upTo} aria-hidden="true" className="absolute bottom-0 h-2.5 w-0.5 rounded-t-full" style={{ left: `${(upTo / CLIP_SECONDS) * 100}%`, background: ink, opacity: 0.45 }} />
        ))}
        <span className="relative flex items-center gap-2.5 font-display text-xl font-bold sm:text-2xl">
          {showPause ? <PauseIcon className="size-7 sm:size-8" strokeWidth={3} /> : <PlayIcon className="size-7 sm:size-8" />}
          {label}
        </span>
        {playing ? (
          <span aria-hidden="true" className="absolute right-3 top-1/2 flex h-5 -translate-y-1/2 items-end gap-0.5 sm:right-4">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="eq-bar w-1 rounded-full" style={{ background: ink, animationDelay: `${i * 140}ms` }} />
            ))}
          </span>
        ) : null}
      </button>

      <div className="mt-2 flex items-center justify-between gap-2 text-xs tabular-nums text-subtle">
        <span aria-live="polite">{caption}</span>
        {running && (ended || position > 0) ? (
          <button
            type="button"
            onClick={() => play(true)}
            className="-my-2 flex min-h-9 shrink-0 items-center gap-1 rounded-full px-2.5 font-semibold text-muted hover:bg-surface-strong hover:text-foreground"
          >
            <RefreshIcon size={13} /> Replay
          </button>
        ) : (
          <span className="shrink-0">Heard {heardSeconds}s of {CLIP_SECONDS}s</span>
        )}
      </div>
      {failed ? (
        <p role="alert" className="mt-2 text-center text-sm text-miss">
          The clip won’t play. Give up to move on to another song.
        </p>
      ) : null}
    </div>
  );
}
