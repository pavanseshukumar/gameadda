"use client";

import { useState } from "react";
import { FilmSetPicker } from "@/components/game/FilmSetPicker";
import { TeamSetup } from "@/components/game/TeamSetup";
import { MultiSelect, Segmented } from "@/components/ui/Controls";
import { ROUND_OPTIONS, TURN_SECONDS_OPTIONS, WORDS_PER_TURN_OPTIONS } from "@/lib/games/head-rush/engine";
import { HEAD_RUSH_CATEGORIES, HEAD_RUSH_WORDS, wordIdsIn } from "@/lib/games/head-rush/words";
import { KIDS_CATEGORIES, KIDS_WORDS } from "@/lib/games/head-rush/kids-words";
import { TimePicker } from "@/components/ui/TimePicker";

const RULES = [
  { title: "Phone on your forehead", body: "One player per team holds the phone to their forehead, screen facing out, without peeking." },
  { title: "Clue it out", body: "The team shouts clues, acts it out, hums the song. Anything but saying the word itself." },
  { title: "Swipe it", body: "Got it? Swipe right for a point. Stuck? Swipe left to pass. Most words when the rounds are up wins." },
];

const KIDS_RULES = [
  { title: "Phone on your head", body: "One player holds the phone on their forehead, picture facing the friends. No peeking!" },
  { title: "Give clues", body: "Friends act it out, make the sound, or say what it does. Just don’t say the word!" },
  { title: "Swipe it", body: "Guessed it? Swipe right for a star. Too tricky? Swipe left for the next one. A grown-up can help with the swipe." },
];

const KIDS_TEAM_NAMES = ["Team Lion", "Team Elephant", "Team Monkey", "Team Peacock", "Team Tiger", "Team Panda"];
const kidsTeamName = (i) => KIDS_TEAM_NAMES[i % KIDS_TEAM_NAMES.length];

export function SetupScreen({ kids = false, initialTeams, initialSettings, onStart }) {
  const [settings, setSettings] = useState({ ...initialSettings, deck: kids ? "kids" : "classic" });
  const categories = kids ? KIDS_CATEGORIES : HEAD_RUSH_CATEGORIES;
  const set = (key, value) => setSettings((s) => ({ ...s, [key]: value }));
  const noCategory = settings.categories.length === 0;
  const poolSize = wordIdsIn(settings.categories, settings.films).length;
  const hasTollywood = settings.categories.some((id) => id === "telugu-movies" || id === "tollywood-stars");

  return (
    <TeamSetup
      allowSolo={false}
      eyebrow={kids ? `For ages 5–7 · ${KIDS_WORDS.length} picture words` : `Party game · ${HEAD_RUSH_WORDS.length} words`}
      title={
        <>
          Head <span className="text-accent-2">Rush</span>
          {kids ? " Kids" : null}
        </>
      }
      intro={
        kids
          ? "Phone on your head, friends acting and making noises. Every card has a picture, so little ones who can’t read yet can play too."
          : "Phone on your forehead, team shouting clues. Guess as many words as you can before the clock runs out."
      }
      rules={kids ? KIDS_RULES : RULES}
      nameFor={kids ? kidsTeamName : undefined}
      initialTeams={initialTeams}
      startDisabled={noCategory}
      onStart={(drafts) => !noCategory && onStart(drafts, settings)}
    >
      <section className="card flex flex-col gap-5 rounded-2xl p-3.5 sm:gap-6 sm:p-6">
        <div>
          <h2 id="time-heading" className="px-1 font-display text-base tracking-tight sm:text-lg">
            Time per turn
          </h2>
          <p className="mb-3 px-1 text-sm text-muted">How long each guesser gets.</p>
          <TimePicker
            labelledBy="time-heading"
            value={settings.turnSeconds}
            onChange={(value) => set("turnSeconds", value)}
            options={TURN_SECONDS_OPTIONS}
          />
        </div>

        <div>
          <h2 id="words-heading" className="px-1 font-display text-base tracking-tight sm:text-lg">
            Words per turn
          </h2>
          <p className="mb-3 px-1 text-sm text-muted">The turn ends early if a team gets through them all.</p>
          <Segmented
            labelledBy="words-heading"
            value={settings.wordsPerTurn}
            onChange={(value) => set("wordsPerTurn", value)}
            options={WORDS_PER_TURN_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
          />
        </div>

        <div>
          <h2 id="rounds-heading" className="px-1 font-display text-base tracking-tight sm:text-lg">
            Rounds
          </h2>
          <p className="mb-3 px-1 text-sm text-muted">Every team plays one turn per round.</p>
          <Segmented
            labelledBy="rounds-heading"
            value={settings.rounds}
            onChange={(value) => set("rounds", value)}
            options={ROUND_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
          />
        </div>

        <div>
          <h2 className="px-1 font-display text-base tracking-tight sm:text-lg">Word categories</h2>
          <p className="mb-3 px-1 text-sm text-muted">
            {noCategory ? "Pick at least one." : `${poolSize} words in the mix. The category shows above each word.`}
          </p>
          <MultiSelect
            label="Word categories"
            values={settings.categories}
            onChange={(values) => set("categories", values)}
            options={categories.map((c) => ({ value: c.id, label: c.label, color: c.color }))}
            className="grid-cols-2 sm:grid-cols-3"
          />
          {noCategory ? (
            <p role="alert" className="mt-2 px-1 text-sm font-medium text-miss">
              Pick at least one category.
            </p>
          ) : null}
        </div>

        {hasTollywood ? (
          <FilmSetPicker
            stacked
            title="Telugu films and stars"
            note="Popular keeps to the ones most people know."
            allLabel="All"
            value={settings.films}
            onChange={(value) => set("films", value)}
          />
        ) : null}
      </section>
    </TeamSetup>
  );
}
