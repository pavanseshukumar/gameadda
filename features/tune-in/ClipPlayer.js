"use client";

import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon, RefreshIcon } from "@/components/ui/icons";
import { CLIP_SECONDS, LISTEN_TIERS } from "@/lib/games/tune-in/engine";
import { teamInk } from "@/lib/games/core/teams";

/**
 * The song's play/pause control: a record you tap, with a ring and a waveform that
 * show how far the clip has played (faint bars: heard in earlier plays). In Tune In the
 * points for each stretch of the clip sit under the waveform.
 * Pressing play while the turn is ready (or paused) calls `onStart` and starts the
 * song in the same tap (phones only let audio start from a tap), so the clock and
 * the music begin together.
 *
 * With `onPause` (Tune In), pausing stops the song and the clock together. Without
 * it (the music quizzes, which have no pause), the record plays and pauses the song
 * only and the clock keeps going. "Replay" starts the clip again from the top.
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
  const now = Math.min(CLIP_SECONDS, Math.floor(position));
  const status = running
    ? playing
      ? "Listen…"
      : ended
        ? "That’s the clip"
        : clockLinked
          ? "Loading…"
          : "Song paused"
    : notStarted
      ? "Tap to play"
      : "Paused";
  const note = running
    ? clockLinked && playing
      ? "Tap the record to pause"
      : "The clock is still running"
    : notStarted
      ? "The clock starts with the song"
      : "Points are frozen. You can still guess";

  return (
    <div className="flex w-full items-center gap-4 sm:gap-6" style={{ "--disc": color, "--disc-ink": teamInk(color) }}>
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
        className="disc"
        data-playing={playing}
        style={{ "--progress": `${progress * 100}%` }}
      >
        <span className="disc-vinyl" aria-hidden="true" />
        <span className="disc-label" aria-hidden="true">
          {showPause ? <PauseIcon size={24} strokeWidth={2.5} /> : <PlayIcon size={24} />}
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <p className="font-display text-lg font-semibold leading-tight" aria-live="polite">
          {status}
        </p>
        <p className="text-sm text-muted">{note}</p>

        <div className="wave mt-2" aria-hidden="true" data-playing={playing}>
          {WAVE.map((height, i) => {
            const at = (i + 0.5) / WAVE.length;
            return <span key={i} data-on={at <= progress ? "played" : at <= heard ? "heard" : undefined} style={{ height: `${height}%`, animationDelay: `${(i % 5) * 90}ms` }} />;
          })}
        </div>

        {/* Tune In: what a right answer is worth at each stretch of the clip. */}
        {clockLinked ? (
          <ol className="mt-1 flex text-xs tabular-nums" aria-label="Points by how much you've heard">
            {LISTEN_TIERS.map(([upTo, points], i) => {
              const from = i ? LISTEN_TIERS[i - 1][0] : -1;
              const current = heardSeconds > from && heardSeconds <= upTo;
              const start = Math.max(0, from);
              return (
                <li
                  key={points}
                  aria-current={current ? "true" : undefined}
                  className={current ? "font-semibold text-foreground" : "text-subtle"}
                  style={{ width: `${((Math.min(upTo, CLIP_SECONDS) - start) / CLIP_SECONDS) * 100}%` }}
                >
                  {points}
                  {i === LISTEN_TIERS.length - 1 ? " points" : ""}
                </li>
              );
            })}
          </ol>
        ) : null}

        <div className="mt-1 flex min-h-6 items-center justify-between text-xs tabular-nums text-subtle">
          <span>
            {now}s of {CLIP_SECONDS}s
          </span>
          {running && (ended || position > 0) ? (
            <button type="button" onClick={() => play(true)} className="-my-2.5 -mr-2 flex min-h-11 items-center gap-1 px-2 font-medium text-muted hover:text-foreground">
              <RefreshIcon size={13} /> Replay
            </button>
          ) : null}
        </div>
        {failed ? (
          <p role="alert" className="text-sm text-miss">
            The clip won’t play. {clockLinked ? "Give up to move on to another song." : "Pick an answer to move on."}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** Bar heights (%) for the waveform. Decorative: the same shape for every song. */
const WAVE = Array.from({ length: 36 }, (_, i) => Math.round(38 + 34 * Math.sin(i * 0.9) * Math.cos(i * 0.37) + 26 * Math.abs(Math.sin(i * 2.3))));
