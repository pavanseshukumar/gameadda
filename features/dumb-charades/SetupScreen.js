"use client";

import { useState } from "react";
import { FilmSetPicker } from "@/components/game/FilmSetPicker";
import { TeamSetup } from "@/components/game/TeamSetup";
import { useNight } from "@/lib/games/game-night/useNight";
import { MultiSelect, Segmented } from "@/components/ui/Controls";
import { DEFAULTS, ROUND_OPTIONS, TURN_SECONDS_OPTIONS } from "@/lib/games/dumb-charades/engine";
import { CHARADES_MOVIES, ERAS, movieIdsIn } from "@/lib/games/dumb-charades/movies";
import { TimePicker } from "@/components/ui/TimePicker";

const RULES = [
  { title: "Only the actor looks", body: "Your team picks an actor. They take the phone, see a Telugu film from 2000 on, and hide the screen." },
  { title: "Act it out, no talking", body: "Show the number of words on your fingers, act each word or the whole story. No words, no lip-reading tricks, no pointing at things that spell it." },
  { title: "Guessed it? Tap it", body: "Your team shouts guesses. Tap Guessed it for a point. Time runs out and the film is revealed. Most points after the last round wins." },
];

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [settings, setSettings] = useState(() => (ROUND_OPTIONS.includes(initialSettings.rounds) ? initialSettings : { ...initialSettings, rounds: DEFAULTS.rounds }));
  const { turns } = useNight();
  const set = (key, value) => setSettings((s) => ({ ...s, [key]: value }));
  const noEra = settings.eras.length === 0;
  const pool = movieIdsIn(settings.eras, settings.films).length;

  return (
    <TeamSetup
      allowSolo={false}
      eyebrow={`Party game · ${CHARADES_MOVIES.length} Telugu films`}
      title={
        <>
          Dumb <span className="text-accent-2">Charades</span>
        </>
      }
      intro="One actor, not a single word. Act out a Telugu film from 2000 on and get your team to shout it before time runs out."
      rules={RULES}
      initialTeams={initialTeams}
      startDisabled={noEra}
      onStart={(drafts) => !noEra && onStart(drafts, turns ? { ...settings, rounds: turns } : settings)}
    >
      <section className="card flex flex-col gap-5 rounded-2xl p-3.5 sm:gap-6 sm:p-6">
        <FilmSetPicker stacked value={settings.films} onChange={(value) => set("films", value)} films={CHARADES_MOVIES} />

        <div>
          <h2 id="time-heading" className="px-1 font-display text-base tracking-tight sm:text-lg">
            Time to act
          </h2>
          <p className="mb-3 px-1 text-sm text-muted">How long each actor gets.</p>
          <TimePicker
            labelledBy="time-heading"
            value={settings.turnSeconds}
            onChange={(value) => set("turnSeconds", value)}
            options={TURN_SECONDS_OPTIONS}
            format={(s) => (s % 60 ? `${s}s` : `${s / 60} min`)}
          />
        </div>

        {turns ? null : (
          <div>
            <h2 id="rounds-heading" className="px-1 font-display text-base tracking-tight sm:text-lg">
              Rounds
            </h2>
            <p className="mb-3 px-1 text-sm text-muted">Every team acts once per round.</p>
            <Segmented
              labelledBy="rounds-heading"
              value={settings.rounds}
              onChange={(value) => set("rounds", value)}
              options={ROUND_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
            />
          </div>
        )}

        <div>
          <h2 className="px-1 font-display text-base tracking-tight sm:text-lg">Which years?</h2>
          <p className="mb-3 px-1 text-sm text-muted">{noEra ? "Pick at least one." : `${pool} films in the mix.`}</p>
          <MultiSelect
            label="Which years"
            values={settings.eras}
            onChange={(values) => set("eras", values)}
            options={ERAS.map((e) => ({ value: e.id, label: e.label, color: e.color }))}
            className="grid-cols-1 sm:grid-cols-3"
          />
          {noEra ? (
            <p role="alert" className="mt-2 px-1 text-sm font-medium text-miss">
              Pick at least one.
            </p>
          ) : null}
        </div>
      </section>
    </TeamSetup>
  );
}
