"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { MAX_TEAMS, MIN_TEAMS, defaultTeamName, teamColor } from "@/lib/games/core/teams";
import { addDraft, fillNames, namedDrafts, saveNames } from "@/lib/games/core/names";
import { ACTIONS as NIGHT } from "@/lib/games/game-night/engine";
import { useNight } from "@/lib/games/game-night/useNight";
import { ArrowRightIcon, PlusIcon, XIcon } from "@/components/ui/icons";
import { Segmented, Stepper } from "@/components/ui/Controls";
import { GameShell } from "./GameShell";
import { GuideLink } from "./GuideLink";
import { PlayedReset } from "./PlayedReset";
import { TurnsPicker } from "./TurnsPicker";
import { TeamBadge } from "./TeamBadge";

const SOLO_NAME = "You";
const soloNameFor = () => SOLO_NAME;

/** Words for the group mode. Defaults are the team games'; Hi-Lo passes "player" ones. */
const TEAM_WORDS = { one: "team", many: "teams", title: "Teams", full: "Six teams max. That’s a full house." };

/**
 * Shared setup screen: hero, a Solo / Teams switch, 2–6 editable teams (or one
 * player name in solo), rules and an optional game-specific settings section (`children`).
 * In solo, `onStart` gets a single draft. Names people type are remembered on this
 * device and open every other game too (lib/games/core/names.js).
 *
 * On a game night there's nothing left to choose once Play is tapped on the night's screen,
 * so the game starts by itself, with its last settings. The screen only shows if that fails
 * (no internet for a poster), or when it's opened for the rules and settings.
 *
 * @param {{
 *   eyebrow: string,
 *   title: React.ReactNode,
 *   intro: string,
 *   rules: { title: string, body: string }[] | ((solo: boolean) => { title: string, body: string }[]),
 *   initialTeams?: { id: string, name: string }[],   this game's last line-up
 *   onStart: (drafts: { id: number, name: string }[]) => void,
 *   children?: React.ReactNode | ((solo: boolean) => React.ReactNode),   settings; a function gets the Solo / Teams choice
 *   startDisabled?: boolean,   e.g. while an async start is in flight
 *   startLabel?: string,
 *   allowSolo?: boolean,       false for games that need a team (e.g. Head Rush: someone has to give clues)
 *   words?: { one, many, title, full },   group wording; Hi-Lo uses players instead of teams
 *   max?: number,              most teams/players (default MAX_TEAMS)
 *   nameFor?: (i) => string,   default name for slot i
 *   colorFor?: (i) => string,  colour for slot i
 *   soloNote?: string,         the line under "Player" in solo
 * }} props
 */
export function TeamSetup({
  eyebrow,
  title,
  intro,
  rules,
  initialTeams,
  onStart,
  children,
  startDisabled = false,
  startLabel,
  allowSolo = true,
  words = TEAM_WORDS,
  max = MAX_TEAMS,
  nameFor = defaultTeamName,
  colorFor = teamColor,
  soloNote = "Just you against the clock. No steals, no passing the turn.",
}) {
  const kind = words.one === "player" ? "players" : "teams";
  const [drafts, setDrafts] = useState(() => namedDrafts(kind, { from: initialTeams, min: MIN_TEAMS, max, nameFor }));
  const [soloChoice, setSolo] = useState(initialTeams?.length === 1);
  // Part of a game night: the night's teams play, so there's nobody to set up here.
  const { night, dispatch: nightDispatch, slug, current: atNight, turns } = useNight();
  const solo = !atNight && allowSolo && soloChoice;
  const [soloName, setSoloName] = useState(
    () => namedDrafts("solo", { from: initialTeams?.length === 1 ? initialTeams : undefined, min: 1, max: 1, nameFor: soloNameFor })[0].name,
  );

  const addTeam = () => setDrafts((current) => (current.length >= max ? current : addDraft(kind, current, nameFor)));

  const removeTeam = (id) => setDrafts((current) => (current.length <= MIN_TEAMS ? current : current.filter((d) => d.id !== id)));

  const rename = (id, name) => {
    const next = drafts.map((d) => (d.id === id ? { ...d, name } : d));
    setDrafts(next);
    saveNames(kind, next, nameFor);
  };

  const renameSolo = (name) => {
    setSoloName(name);
    saveNames("solo", [{ id: 1, name }], soloNameFor);
  };

  const start = () => {
    if (atNight) {
      nightDispatch({ type: NIGHT.START_GAME, slug });
      return onStart(night.teams.map((t) => ({ id: Number(t.id), name: t.name })));
    }
    if (solo) return onStart([{ id: 1, name: soloName.trim() || SOLO_NAME }]);
    const named = fillNames(drafts, nameFor);
    saveNames(kind, named, nameFor);
    onStart(named);
  };

  const [openFailed, setOpenFailed] = useState(false);
  const opening = atNight && night.started && !openFailed;
  const opened = useRef(false);
  const open = useEffectEvent(async () => {
    if (opened.current) return;
    opened.current = true;
    try {
      await start();
    } finally {
      // A game that did start has replaced this screen by now.
      setOpenFailed(true);
    }
  });
  useEffect(() => {
    if (opening && !startDisabled) open();
  }, [opening, startDisabled]);

  if (opening) {
    return (
      <GameShell gameBar teamColor={colorFor(0)}>
        <div className="grid flex-1 place-items-center" role="status">
          <span className="sr-only">Starting the game…</span>
          <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
        </div>
      </GameShell>
    );
  }

  // The stepper adds or removes the last team, one at a time.
  const setTeamCount = (count) => (count > drafts.length ? addTeam() : removeTeam(drafts[drafts.length - 1].id));

  return (
    <GameShell gameBar teamColor={colorFor(0)}>
      <section className="anim-rise pt-2 sm:pt-6">
        <p className="font-display text-xs font-semibold text-accent-2 sm:text-sm">{eyebrow}</p>
        <h1 className="mt-1 font-title text-title font-semibold sm:mt-2">
          {title}
        </h1>
        <p className="mt-2 max-w-md text-sm leading-snug text-muted sm:mt-4 sm:text-base">{intro}</p>
      </section>

      <form
        className="mt-5 flex flex-1 flex-col gap-4 sm:mt-6 sm:gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          start();
        }}
      >
        <section className="card rounded-2xl p-3.5 sm:p-6" aria-labelledby="teams-heading">
          {allowSolo && !atNight ? (
            <Segmented
              label="Who's playing"
              value={solo}
              onChange={setSolo}
              options={[
                { value: true, label: "Solo" },
                { value: false, label: words.title },
              ]}
              className="mb-4 sm:mb-5"
            />
          ) : null}

          {atNight ? (
            <>
              <h2 id="teams-heading" className="px-1 font-display text-base font-semibold tracking-tight sm:text-lg">
                Game night teams
              </h2>
              <p className="px-1 text-sm text-muted">
                Game {night.results.length + 1} of {night.games.length}.{words.one === "player" ? " Each team picks someone to play this one." : ""}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {night.teams.map((team) => (
                  <li key={team.id} className="chip flex min-w-0 items-center gap-2 px-3 py-1.5 text-sm font-medium">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: team.color }} aria-hidden="true" />
                    <span className="min-w-0 break-words">{team.name}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 px-1">
                <TurnsPicker slug={slug} title="this game" value={turns} onChange={(n) => nightDispatch({ type: NIGHT.SET_TURNS, slug, turns: n })} />
              </div>
            </>
          ) : solo ? (
            <>
              <h2 id="teams-heading" className="px-1 font-display text-base font-semibold tracking-tight sm:text-lg">
                Player
              </h2>
              <p className="px-1 text-sm text-muted">{soloNote}</p>
              <div className="field mt-3 flex items-center gap-3 p-1.5 pl-2 sm:mt-4 sm:p-2 sm:pl-2.5">
                <TeamBadge color={colorFor(0)}>1</TeamBadge>
                <label className="sr-only" htmlFor="solo-name">
                  Your name
                </label>
                <input
                  id="solo-name"
                  value={soloName}
                  maxLength={24}
                  autoComplete="off"
                  placeholder={SOLO_NAME}
                  onChange={(event) => renameSolo(event.target.value)}
                  className="h-9 min-w-0 flex-1 bg-transparent text-base font-medium sm:h-10 outline-none placeholder:text-subtle"
                />
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-4 px-1">
                <h2 id="teams-heading" className="font-display text-base font-semibold tracking-tight sm:text-lg">
                  {words.title}
                </h2>
                <Stepper value={drafts.length} min={MIN_TEAMS} max={max} onChange={setTeamCount} label={`Number of ${words.many}`} unit={words.many} />
              </div>

              <ul className="mt-3 flex flex-col gap-2 sm:mt-4 sm:gap-2.5">
                {drafts.map((draft, index) => (
                  <li key={draft.id} className="field anim-rise flex items-center gap-3 p-1.5 pl-2 sm:p-2 sm:pl-2.5" style={{ "--team": colorFor(index) }}>
                    <TeamBadge color={colorFor(index)}>{index + 1}</TeamBadge>
                    <label className="sr-only" htmlFor={`team-${draft.id}`}>
                      {`${words.one.charAt(0).toUpperCase()}${words.one.slice(1)} ${index + 1} name`}
                    </label>
                    <input
                      id={`team-${draft.id}`}
                      value={draft.name}
                      maxLength={24}
                      autoComplete="off"
                      placeholder={nameFor(draft.id - 1)}
                      onChange={(event) => rename(draft.id, event.target.value)}
                      className="h-9 min-w-0 flex-1 bg-transparent text-base font-medium sm:h-10 outline-none placeholder:text-subtle"
                    />
                    <button
                      type="button"
                      className="btn btn-ghost size-10 shrink-0 p-0"
                      onClick={() => removeTeam(draft.id)}
                      disabled={drafts.length <= MIN_TEAMS}
                      aria-label={`Remove ${draft.name || nameFor(draft.id - 1)}`}
                    >
                      <XIcon size={18} />
                    </button>
                  </li>
                ))}
              </ul>

              {drafts.length < max ? (
                <button
                  type="button"
                  onClick={addTeam}
                  className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line-strong font-display font-semibold text-muted transition hover:border-accent hover:text-foreground sm:mt-2.5"
                >
                  <PlusIcon size={18} strokeWidth={3} /> Add {words.one}
                </button>
              ) : (
                <p className="mt-3 text-center text-sm text-subtle">{words.full}</p>
              )}
            </>
          )}
        </section>

        {typeof children === "function" ? children(solo) : children}

        <PlayedReset slug={slug} />

        {/* Phones: one compact card of numbered rules. Wider screens: three cards side by side. */}
        <section aria-labelledby="rules-heading" className="rules card rounded-2xl p-3.5">
          <h2 id="rules-heading" className="px-1 pb-1 font-display text-base font-semibold tracking-tight sm:sr-only">
            How to play
          </h2>
          <ol className="flex flex-col divide-y divide-line sm:grid sm:grid-cols-3 sm:gap-3 sm:divide-y-0">
            {(typeof rules === "function" ? rules(solo) : rules).map((rule, i) => (
              <li key={rule.title} className="rule-item flex gap-3 px-1 py-2.5">
                <span className="inline-grid size-7 shrink-0 place-items-center rounded-full bg-[var(--select-bg)] font-display text-sm font-semibold text-[var(--select-fg)]" style={{ "--tint": "var(--select-bg)" }}>
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-display font-semibold leading-tight sm:mt-2">{rule.title}</p>
                  <p className="mt-0.5 text-sm leading-snug text-muted sm:mt-1 sm:leading-relaxed">{rule.body}</p>
                </div>
              </li>
            ))}
          </ol>
          {slug ? <GuideLink slug={slug} /> : null}
        </section>

        <div className="cta-bar mt-auto">
          <button type="submit" className="btn btn-primary h-12 w-full text-base" disabled={startDisabled}>
            {startLabel ?? "Start game"} <ArrowRightIcon size={20} />
          </button>
        </div>
      </form>
    </GameShell>
  );
}

