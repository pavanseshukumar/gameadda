"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { MultiSelect, Segmented, Toggle } from "@/components/ui/Controls";
import { MAX_PLAYERS, PACE_OPTIONS, TICKET_OPTIONS, defaultPlayerName, playerColor } from "@/lib/games/housie/engine";
import { PRIZES } from "@/lib/games/housie/tickets";

const RULES = [
  { title: "Get your tickets", body: "Everyone gets tickets with 15 numbers. Open yours on your own phone from a link, or copy it onto paper." },
  { title: "Dab as they're called", body: "This screen calls numbers from 1 to 90, out loud if you like. Mark them off on your ticket as they come." },
  { title: "Shout it!", body: "Got a prize? Shout, and the caller taps Claim. The app checks your ticket: a real win scores, a wrong shout is a bogey." },
];

const PLAYER_WORDS = { one: "player", many: "players", title: "Players", full: "Ten players max. Pass the snacks!" };

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [ticketsEach, setTicketsEach] = useState(initialSettings.ticketsEach);
  const [pace, setPace] = useState(initialSettings.pace);
  const [voice, setVoice] = useState(initialSettings.voice);
  const [prizes, setPrizes] = useState(initialSettings.prizes);

  return (
    <TeamSetup
      eyebrow="Family classic · numbers 1–90"
      title={
        <>
          Hou<span className="text-accent-2">sie</span>
        </>
      }
      intro="Tambola for the whole family. This screen calls the numbers and checks every claim."
      rules={RULES}
      initialTeams={initialTeams}
      words={PLAYER_WORDS}
      max={MAX_PLAYERS}
      nameFor={defaultPlayerName}
      colorFor={playerColor}
      soloNote="Just you and a ticket. Fill it before 90 numbers run out."
      onStart={(drafts) => onStart(drafts, { ticketsEach, pace, voice, prizes })}
    >
      <section className="card flex flex-col gap-6 rounded-[1.75rem] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="tickets-heading" className="font-display text-xl font-bold tracking-tight">
              Tickets each
            </h2>
            <p className="text-sm text-muted">More tickets, more chances.</p>
          </div>
          <Segmented
            labelledBy="tickets-heading"
            value={ticketsEach}
            onChange={setTicketsEach}
            options={TICKET_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
            className="w-full sm:w-auto sm:min-w-56"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="pace-heading" className="font-display text-xl font-bold tracking-tight">
              Calling
            </h2>
            <p className="text-sm text-muted">Automatic every few seconds, or tap for each number.</p>
          </div>
          <Segmented
            labelledBy="pace-heading"
            value={pace}
            onChange={setPace}
            options={PACE_OPTIONS.map((s) => ({ value: s, label: s ? `${s}s` : "Tap" }))}
            className="w-full sm:w-auto sm:min-w-64"
          />
        </div>
        <Toggle checked={voice} onChange={setVoice} label="Read numbers out loud" description="Uses this device's voice, with the classic calls like “Two little ducks, twenty-two”." />
        <div className="px-1">
          <h2 className="font-display text-xl font-bold tracking-tight">Prizes</h2>
          <p className="mb-3 text-sm text-muted">The game ends when every prize is won.</p>
          <MultiSelect
            label="Prizes"
            values={prizes}
            onChange={(next) => setPrizes(next.length ? next : ["fullHouse"])}
            options={PRIZES.map((p) => ({ value: p.key, label: p.label }))}
            className="grid-cols-2 sm:grid-cols-3"
          />
        </div>
      </section>
    </TeamSetup>
  );
}
