"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented } from "@/components/ui/Controls";
import { CARDS_OPTIONS, CARD_COUNT, MODES, QUICK_SECONDS, STEP_POINTS } from "@/lib/games/tagline-trail/engine";

const TRAIL_RULES = [
  { title: "Read the poster line", body: "Every card is the tagline from a Telugu film’s poster. Type the film’s name for the full 4 points." },
  { title: "Follow the trail", body: "Stuck, or guessed wrong? The next clue appears and the card is worth a point less: year and genre, then the stars, then four films to pick from." },
  { title: "Most points wins", body: "Teams take a card each in turn. Spelling is forgiving: “Bahubali” counts for Baahubali." },
];
const QUICK_RULES = [
  { title: "Tagline and four films", body: `Every card shows a poster tagline and four films. You have ${QUICK_SECONDS} seconds to pick.` },
  { title: "Right is a point", body: "Teams take a card each in turn. Wrong or out of time scores nothing, and the film is shown." },
  { title: "Most points wins", body: "Play on your own for a high score, or with teams to see who knows their posters best." },
];

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [mode, setMode] = useState(initialSettings.mode);
  const [cards, setCards] = useState(initialSettings.cards);
  const empty = CARD_COUNT === 0;

  return (
    <TeamSetup
      eyebrow={`Movie game · ${CARD_COUNT} poster taglines`}
      title={
        <>
          Tagline <span className="text-accent-2">Trail</span>
        </>
      }
      intro="Name the Telugu film from the line on its poster. The longer the trail, the fewer the points."
      rules={mode === MODES.QUICK ? QUICK_RULES : TRAIL_RULES}
      initialTeams={initialTeams}
      soloNote="Just you and the posters. See how many points you can rack up."
      startDisabled={empty}
      onStart={(drafts) => !empty && onStart(drafts, { mode, cards })}
    >
      <section className="card flex flex-col gap-5 rounded-[1.75rem] p-3.5 sm:gap-6 sm:p-6">
        <div>
          <h2 id="mode-heading" className="px-1 font-display text-lg tracking-tight sm:text-xl">
            Mode
          </h2>
          <p className="mb-3 px-1 text-sm text-muted">
            {mode === MODES.QUICK
              ? `The tagline and four films at once, ${QUICK_SECONDS} seconds a card.`
              : `Type the film; clues come one at a time, from ${STEP_POINTS[0]} points down to ${STEP_POINTS.at(-1)}.`}
          </p>
          <Segmented
            labelledBy="mode-heading"
            value={mode}
            onChange={setMode}
            options={[
              { value: MODES.TRAIL, label: "Trail" },
              { value: MODES.QUICK, label: "Quick-fire" },
            ]}
          />
        </div>

        <div>
          <h2 id="cards-heading" className="px-1 font-display text-lg tracking-tight sm:text-xl">
            Cards each
          </h2>
          <p className="mb-3 px-1 text-sm text-muted">How many taglines every team (or you, solo) gets.</p>
          <Segmented
            labelledBy="cards-heading"
            value={cards}
            onChange={setCards}
            options={CARDS_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
          />
        </div>

        {empty ? (
          <p role="alert" className="px-1 text-sm font-semibold text-miss">
            No taglines yet. They arrive with the next TMDB refresh.
          </p>
        ) : null}
      </section>
    </TeamSetup>
  );
}
