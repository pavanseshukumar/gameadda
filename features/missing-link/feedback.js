import { CLUE_INFO, selectTeam } from "@/lib/games/missing-link/engine";

/** Map the engine's latest event to a toast message. */
export function feedbackFromEvent(state, event) {
  if (!event) return null;
  const team = (id) => selectTeam(state, id)?.name ?? "Next team";
  switch (event.type) {
    case "wrong":
      return { id: event.seq, tone: "miss", title: `Not ${event.guess}`, detail: "Keep guessing!" };
    case "clue":
      return { id: event.seq, tone: "info", title: `${CLUE_INFO[event.clue]?.label ?? "Clue"} revealed`, detail: null };
    case "choices":
      return { id: event.seq, tone: "info", title: "Four names", detail: "One of them is the link" };
    case "timeout":
      return event.steal ? { id: event.seq, tone: "miss", title: "Time’s up!", detail: `${team(event.nextTeamId)} can steal` } : null;
    case "swapped":
      return { id: event.seq, tone: "info", title: "New movies", detail: "Same team, fresh link" };
    case "puzzles-recycled":
      return { id: event.seq, tone: "info", title: "All links played", detail: "Reshuffling" };
    default:
      return null;
  }
}
