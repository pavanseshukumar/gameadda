"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Toggle } from "@/components/ui/Controls";
import { PlusIcon, ShuffleIcon, XIcon } from "@/components/ui/icons";
import { MAX_GAMES, MIN_GAMES, PLACE_POINTS } from "@/lib/games/game-night/engine";
import { NIGHT_GAMES, suggestGame, suggestLineup, teamLimit } from "@/lib/games/game-night/lineup";
import { GAME_SHELVES, findGame } from "@/lib/games/registry";
import { GameTile } from "./GameTile";

const RULES = [
  { title: "Same teams all night", body: "Set your teams once. Every game opens with them, ready to go." },
  { title: "Places, not points", body: `Win a game for ${PLACE_POINTS[0]}, come second for ${PLACE_POINTS[1]}, third for ${PLACE_POINTS[2]}. Ties share the better place.` },
  { title: "One champion", body: "Most points at the end takes the night. Level on points? Whoever won more games." },
];

export function SetupScreen({ night, onStart }) {
  const [games, setGames] = useState(() => suggestLineup(MIN_GAMES));
  const [finale, setFinale] = useState(night.finale);
  const [error, setError] = useState(null);

  const change = (next) => {
    setGames(next);
    setError(null);
  };
  const toggle = (slug) => change(games.includes(slug) ? games.filter((g) => g !== slug) : [...games, slug]);

  const start = (teams) => {
    const tooBig = games.find((slug) => teams.length > teamLimit(slug));
    if (tooBig) {
      setError(`${findGame(tooBig).title} takes ${teamLimit(tooBig)} teams at most. Swap it, or play with fewer teams.`);
      return;
    }
    onStart(teams, games, finale);
  };

  return (
    <TeamSetup
      eyebrow="A few games, one winner"
      title={
        <>
          Game <span className="text-accent-2">Night</span>
        </>
      }
      intro="Line up a few games, keep the same teams, and play for one running score."
      rules={RULES}
      allowSolo={false}
      initialTeams={night.teams}
      startDisabled={games.length < MIN_GAMES}
      startLabel={games.length < MIN_GAMES ? `Pick ${MIN_GAMES - games.length} more` : "Start the night"}
      onStart={start}
    >
      <section className="card flex flex-col gap-4 rounded-2xl p-3.5 sm:p-6" aria-labelledby="lineup-heading">
        <div className="flex items-center justify-between gap-3 px-1">
          <div>
            <h2 id="lineup-heading" className="font-display text-lg font-semibold tracking-tight">
              Tonight’s games
            </h2>
            <p className="text-sm text-muted">
              {MIN_GAMES} to {MAX_GAMES}, played in this order.
            </p>
          </div>
          <button type="button" className="btn btn-secondary h-11 shrink-0 px-3.5 text-sm" onClick={() => change(suggestLineup(Math.max(MIN_GAMES, games.length)))}>
            <ShuffleIcon size={18} /> Shuffle
          </button>
        </div>

        <ol className="flex flex-col gap-2">
          {games.map((slug, i) => {
            const game = findGame(slug);
            return (
              <li key={slug} className="field anim-rise flex items-center gap-2.5 p-1.5 sm:gap-3">
                <GameTile game={game} />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block font-display font-semibold">{game.title}</span>
                  <span className="block text-xs text-muted">{game.duration}</span>
                </span>
                <span className="flex shrink-0">
                  <button
                    type="button"
                    className="btn btn-ghost size-11 p-0"
                    onClick={() => change(games.map((g) => (g === slug ? suggestGame(games.filter((x) => x !== slug), slug) : g)))}
                    aria-label={`Swap ${game.title} for another game`}
                  >
                    <ShuffleIcon size={18} />
                  </button>
                  <button type="button" className="btn btn-ghost size-11 p-0" onClick={() => toggle(slug)} aria-label={`Remove ${game.title}, game ${i + 1}`}>
                    <XIcon size={18} />
                  </button>
                </span>
              </li>
            );
          })}
        </ol>

        {games.length < MAX_GAMES ? (
          <button
            type="button"
            onClick={() => change([...games, suggestGame(games)])}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line-strong font-display font-semibold text-muted transition hover:border-accent hover:text-foreground"
          >
            <PlusIcon size={18} strokeWidth={3} /> Add a surprise game
          </button>
        ) : null}

        <details className="night-picker">
          <summary className="btn btn-secondary h-12 w-full text-base">Choose the games yourself</summary>
          <p className="mt-3 px-1 text-sm text-muted" aria-live="polite">
            {games.length} of {MAX_GAMES} picked{games.length >= MAX_GAMES ? ". Remove one to pick another." : "."}
          </p>
          {GAME_SHELVES.map((shelf) => (
            <fieldset key={shelf.value} className="mt-3">
              <legend className="px-1 text-sm font-medium text-muted">{shelf.label}</legend>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {NIGHT_GAMES.filter((g) => g.shelf === shelf.value).map((g) => {
                  const on = games.includes(g.slug);
                  return (
                    <button key={g.slug} type="button" aria-pressed={on} disabled={!on && games.length >= MAX_GAMES} onClick={() => toggle(g.slug)} className="night-chip">
                      {g.title}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </details>

        <Toggle label="Big finish" description="The last game counts double." checked={finale} onChange={setFinale} />
        {error ? (
          <p role="alert" className="rounded-2xl border border-miss/40 px-4 py-3 text-sm font-medium text-miss">
            {error}
          </p>
        ) : null}
      </section>
    </TeamSetup>
  );
}
