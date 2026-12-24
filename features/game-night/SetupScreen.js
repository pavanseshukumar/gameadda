"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { TurnsPicker } from "@/components/game/TurnsPicker";
import { Toggle } from "@/components/ui/Controls";
import { PlusIcon, ShuffleIcon, XIcon } from "@/components/ui/icons";
import { MAX_GAMES, MIN_GAMES, PLACE_POINTS } from "@/lib/games/game-night/engine";
import { NIGHT_GAMES, suggestGame, suggestLineup } from "@/lib/games/game-night/lineup";
import { turnsFor } from "@/lib/games/game-night/turns";
import { GAME_SHELVES, findGame } from "@/lib/games/registry";
import { GameTile } from "./GameTile";

const SHELVES = GAME_SHELVES.map((shelf) => ({ ...shelf, games: NIGHT_GAMES.filter((g) => g.shelf === shelf.value) })).filter((shelf) => shelf.games.length);

const RULES = [
  { title: "Same teams all night", body: "Set your teams once. Every game opens with them, ready to go." },
  { title: "Places, not points", body: `Win a game for ${PLACE_POINTS[0]}, come second for ${PLACE_POINTS[1]}, third for ${PLACE_POINTS[2]}. Ties share the better place.` },
  { title: "One champion", body: "Most points at the end takes the night. Level on points? Whoever won more games." },
];

export function SetupScreen({ night, onStart }) {
  const [games, setGames] = useState(() => suggestLineup(MIN_GAMES));
  const [turns, setTurns] = useState(night.turns ?? {});
  const [finale, setFinale] = useState(night.finale);

  const toggle = (slug) => setGames(games.includes(slug) ? games.filter((g) => g !== slug) : [...games, slug]);

  return (
    <TeamSetup
      eyebrow="A few games, one winner"
      title={
        <>
          Game <span className="text-accent-2">Night</span>
        </>
      }
      intro="Line up a few movie games, keep the same teams, and play for one running score."
      rules={RULES}
      allowSolo={false}
      initialTeams={night.teams}
      startDisabled={games.length < MIN_GAMES}
      startLabel={games.length < MIN_GAMES ? `Pick ${MIN_GAMES - games.length} more` : "Start the night"}
      onStart={(teams) => onStart({ teams, games, finale, turns })}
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
          <button type="button" className="btn btn-secondary h-11 shrink-0 px-3.5 text-sm" onClick={() => setGames(suggestLineup(Math.max(MIN_GAMES, games.length)))}>
            <ShuffleIcon size={18} /> Shuffle
          </button>
        </div>

        <ol className="flex flex-col gap-2">
          {games.map((slug, i) => {
            const game = findGame(slug);
            return (
              <li key={slug} className="field anim-rise flex flex-wrap items-center gap-2.5 p-1.5 sm:gap-3">
                <GameTile game={game} />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block font-display font-semibold">{game.title}</span>
                  <span className="block text-xs text-muted">{game.duration}</span>
                </span>
                <span className="flex shrink-0">
                  <button
                    type="button"
                    className="btn btn-ghost size-11 p-0"
                    onClick={() => setGames(games.map((g) => (g === slug ? suggestGame(games.filter((x) => x !== slug), slug) : g)))}
                    aria-label={`Swap ${game.title} for another game`}
                  >
                    <ShuffleIcon size={18} />
                  </button>
                  <button type="button" className="btn btn-ghost size-11 p-0" onClick={() => toggle(slug)} aria-label={`Remove ${game.title}, game ${i + 1}`}>
                    <XIcon size={18} />
                  </button>
                </span>
                <div className="w-full px-1 pb-1">
                  <TurnsPicker slug={slug} title={game.title} value={turnsFor(turns, slug)} onChange={(n) => setTurns({ ...turns, [slug]: n })} />
                </div>
              </li>
            );
          })}
        </ol>

        {games.length < MAX_GAMES ? (
          <button
            type="button"
            onClick={() => setGames([...games, suggestGame(games)])}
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
          {SHELVES.map((shelf) => (
            <fieldset key={shelf.value} className="mt-3">
              <legend className="px-1 text-sm font-medium text-muted">{shelf.label}</legend>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {shelf.games.map((g) => {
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
      </section>
    </TeamSetup>
  );
}
