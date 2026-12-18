"use client";

import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon, RefreshIcon } from "@/components/ui/icons";
import { CLIP_SECONDS, LISTEN_TIERS } from "@/lib/games/tune-in/engine";
import { teamInk } from "@/lib/games/core/teams";

const RING = 2 * Math.PI * 46; // circumference of the progress ring (r = 46 in a 100 box)

/**
 * The one control for the turn: a big play/pause button that runs the song and
 * the clock together. Play starts (or resumes) both in the same tap (phones only
 * let audio start from a tap); Pause stops both. A ring around the button fills
 * as the clip plays. Once the clip has played out, "Replay song" starts it again
 * from the top while the clock keeps going.
 * Reports how far into the clip it has got through `onHeard`.
 *
 * @param {{
 *   src: string,
 *   running: boolean,          the turn clock is running
 *   canStart: boolean,         the turn can be started (or resumed) by pressing play
 *   notStarted: boolean,       nothing played yet this turn
 *   onStart: () => void,
 *   onPause: () => void,
 *   toggleRef?: { current: ((force?: boolean) => void) | null },   lets the screen press it too (Enter, resuming after a dialog)
 *   heardSeconds: number,
 *   color: string,
 *   onHeard: (seconds: number) => void,
 * }} props
 */
export function ClipPlayer({ src, running, canStart, notStarted, onStart, onPause, toggleRef, heardSeconds, color, onHeard }) {
  const enabled = running || canStart;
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
    if (running) {
      // Pause: the song and the clock stop together.
      audioRef.current?.pause();
      onPause();
      return;
    }
    onStart();
    play();
  };

  // Let the screen press the same button (the Enter or Space key counts as a tap).
  useEffect(() => {
    if (!toggleRef) return undefined;
    toggleRef.current = toggle;
    return () => {
      toggleRef.current = null;
    };
  });

  const progress = Math.min(1, position / CLIP_SECONDS);
  const heard = Math.min(1, heardSeconds / CLIP_SECONDS);
  const label = running ? "Pause" : notStarted ? "Play" : "Resume";
  const caption = running
    ? ended
      ? "Song over · the clock is still running"
      : playing
        ? "Playing · tap to pause the song and clock"
        : "Loading the song…"
    : notStarted
      ? "Tap to play · the clock starts with the song"
      : "Paused · tap to carry on";

  return (
    <div className="flex flex-col items-center">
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
        aria-label={running ? "Pause the song and the clock" : notStarted ? "Play the song and start the clock" : "Resume the song and the clock"}
        className="press relative grid size-24 shrink-0 place-items-center rounded-full disabled:opacity-50 sm:size-32 lg:size-40"
      >
        {/* Progress ring: the clip so far (faint: heard in earlier plays). */}
        <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 size-full -rotate-90">
          <circle cx="50" cy="50" r="46" fill="none" stroke="var(--line-strong)" strokeWidth="5" />
          <circle cx="50" cy="50" r="46" fill="none" stroke={color} strokeOpacity="0.35" strokeWidth="5" strokeDasharray={RING} strokeDashoffset={RING * (1 - heard)} strokeLinecap="round" />
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeDasharray={RING}
            strokeDashoffset={RING * (1 - progress)}
            strokeLinecap="round"
            className="transition-[stroke-dashoffset] duration-300"
          />
        </svg>
        <span
          className="relative grid size-[78%] place-items-center rounded-full border-2 border-edge shadow-lg"
          style={{ background: color, color: teamInk(color) }}
        >
          {playing ? <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full opacity-20" style={{ background: color }} /> : null}
          {running ? <PauseIcon className="size-8 sm:size-9 lg:size-12" strokeWidth={3} /> : <PlayIcon className="size-8 translate-x-0.5 sm:size-9 lg:size-12" />}
        </span>
      </button>

      <p className="mt-1.5 font-display text-lg font-bold leading-tight">{label}</p>
      <p className="mt-0.5 text-center text-xs text-subtle" aria-live="polite">
        {caption}
      </p>

      <div className="mt-3 w-full max-w-md">
        <div className="relative h-2 rounded-full bg-[var(--line-strong)]" role="presentation">
          <div className="absolute inset-y-0 left-0 rounded-full opacity-40" style={{ width: `${heard * 100}%`, background: color }} />
          <div className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-200" style={{ width: `${progress * 100}%`, background: color }} />
          {LISTEN_TIERS.filter(([upTo]) => Number.isFinite(upTo)).map(([upTo]) => (
            <span
              key={upTo}
              aria-hidden="true"
              className="absolute -top-1 h-4 w-0.5 rounded-full bg-foreground/40"
              style={{ left: `${(upTo / CLIP_SECONDS) * 100}%` }}
            />
          ))}
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-2 text-xs tabular-nums text-subtle">
          <span>Heard {heardSeconds}s of {CLIP_SECONDS}s</span>
          {running && (ended || position > 0) ? (
            <button
              type="button"
              onClick={() => play(true)}
              className="-my-2 flex min-h-9 items-center gap-1 rounded-full px-2.5 font-semibold text-muted hover:bg-surface-strong hover:text-foreground"
            >
              <RefreshIcon size={13} /> Replay song
            </button>
          ) : null}
        </div>
        {failed ? (
          <p role="alert" className="mt-2 text-center text-sm text-miss">
            The clip won’t play. Pause and swap for another song.
          </p>
        ) : null}
      </div>
    </div>
  );
}
