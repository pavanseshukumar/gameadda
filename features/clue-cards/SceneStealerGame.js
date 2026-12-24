"use client";

import { useEffect, useState } from "react";
import { sceneStealer } from "@/lib/games/clue-cards/sceneGame";
import { SCENE_ZOOMS } from "@/lib/games/clue-cards/scenes";
import { CLUE_POINTS } from "@/lib/games/clue-cards/engine";
import { ClueCardsGame } from "./ClueCardsGame";

const COPY = {
  eyebrow: "Picture game",
  title: (
    <>
      Scene
      {" "}
      <span className="text-accent-2">Stealer</span>
    </>
  ),
  intro: "A still from a Telugu movie, zoomed right in. It pulls back with every clue. Name the film before it does.",
  thing: "movie",
  answerLabel: "The movie",
  cardIcon: "🎥",
  sayIt: "Guess as often as you like",
  guessLabel: "Movie name",
  guessPlaceholder: "Type the movie name",
  step: "Shot",
  nextStep: "Zoom out",
  readyHint: `The scene starts zoomed right in and pulls back with each clue. Name it up close for ${CLUE_POINTS[0]}, then ${CLUE_POINTS.slice(1).join(", then ")}.`,
  credit: "Stills from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.",
  rules: [
    { title: "Up close", body: `Each card is a still from a film, zoomed right in on one spot. Name the movie from that for ${CLUE_POINTS[0]}.` },
    { title: "Zoom out for clues", body: `Half way out with the year for ${CLUE_POINTS[1]}. The whole scene and its stars for ${CLUE_POINTS[2]}.` },
    { title: "Type your guess", body: "Start typing and pick the movie from the list, or type it all: small spelling slips are fine. Wrong guesses cost only time." },
  ],
};

/* ------------------------------------------------------------------ */
/* Loading the stills                                                   */
/* ------------------------------------------------------------------ */

/** src → "ready" | "failed" | Promise, for the whole visit: each still downloads once. */
const stills = new Map();

function loadStill(src) {
  const known = stills.get(src);
  if (known) return known instanceof Promise ? known : Promise.resolve(known);
  const pending = new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    const timer = setTimeout(() => done("failed"), 15_000);
    function done(status) {
      clearTimeout(timer);
      img.onload = img.onerror = null;
      stills.set(src, status);
      resolve(status);
    }
    img.onload = () => done("ready");
    img.onerror = () => done("failed");
    img.src = src;
  });
  stills.set(src, pending);
  return pending;
}

/** "loading", "ready" or "failed" for the still at `src`. */
function useStill(src) {
  const [seen, setSeen] = useState({ src: null, status: "loading" });
  useEffect(() => {
    let active = true;
    loadStill(src).then((status) => active && setSeen({ src, status }));
    return () => {
      active = false;
    };
  }, [src]);
  if (seen.src === src) return seen.status;
  const known = stills.get(src);
  return typeof known === "string" ? known : "loading";
}

/* ------------------------------------------------------------------ */
/* The picture                                                          */
/* ------------------------------------------------------------------ */

/**
 * The still in a viewfinder, zoomed in for the clues showing. Scaling about a point
 * inside the frame keeps the frame covered, so any focus works at any zoom.
 */
function SceneStill({ card, step, revealed }) {
  const status = useStill(card.still);
  const zoom = revealed ? 1 : SCENE_ZOOMS[Math.min(SCENE_ZOOMS.length, Math.max(1, step)) - 1];
  const [fx, fy] = card.focus;

  return (
    <figure className="scene-frame relative mt-4 aspect-video overflow-hidden rounded-2xl">
      <div
        role="img"
        aria-label={revealed ? `A still from ${card.answer}` : "A still from the film, zoomed in"}
        className={`absolute inset-0 bg-cover bg-center transition-opacity duration-300 motion-safe:transition-[transform,opacity] motion-safe:duration-700 motion-safe:ease-out ${status === "ready" ? "opacity-100" : "opacity-0"}`}
        style={{ backgroundImage: `url("${card.still}")`, transform: `scale(${zoom})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }}
      />
      {status === "loading" ? (
        <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <span className="size-8 animate-spin rounded-full border-2 border-white/30 border-t-white" />
        </span>
      ) : status === "failed" ? (
        <figcaption className="absolute inset-0 grid place-items-center px-6 text-center text-sm font-medium text-white">
          This scene didn’t load. Zoom out for the year and the stars, or give up.
        </figcaption>
      ) : null}
      {/* Viewfinder corners and the zoom readout. */}
      <span aria-hidden="true" className="scene-corners pointer-events-none absolute inset-3" />
      {revealed ? null : (
        <span aria-hidden="true" className="scene-zoom absolute bottom-2.5 right-3 rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums">
          {zoom}×
        </span>
      )}
    </figure>
  );
}

/** On the ready card: fetch the still before the clock starts, and offer a swap when it fails. */
function StillCheck({ card, onSwap }) {
  const status = useStill(card.still);
  if (status === "ready") return <p className="mt-3 text-xs font-medium text-subtle">Scene loaded ✓</p>;
  if (status === "loading") return <p className="mt-3 text-xs font-medium text-subtle">Loading the scene…</p>;
  return (
    <div className="mt-3">
      <p className="text-sm font-medium text-miss">This scene didn’t load. Check the connection, or try another.</p>
      <button type="button" className="btn btn-secondary mt-2 h-11 w-full text-sm" onClick={onSwap}>
        Swap scene
      </button>
    </div>
  );
}

export function SceneStealerGame() {
  return <ClueCardsGame game={sceneStealer} copy={COPY} Media={SceneStill} ReadyNote={StillCheck} />;
}
