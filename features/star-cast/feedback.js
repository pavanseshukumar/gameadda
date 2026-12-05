import { selectTeam } from "@/lib/games/star-cast/engine";
import { bandFor } from "@/lib/games/hot-and-cold/temperature";
import { CLUE_INFO } from "@/lib/games/star-cast/engine";

/** Map the engine's latest event to a toast message. */
export function feedbackFromEvent(state, event) {
  if (!event) return null;
  const team = (id) => selectTeam(state, id)?.name ?? "Next team";

  switch (event.type) {
    case "wrong":
      return { id: event.seq, tone: "miss", title: `Not “${event.guess}”`, detail: "Keep guessing!" };
    case "unknown":
      return { id: event.seq, tone: "miss", title: `Not “${event.guess}”`, detail: "Not in our movie list, so no temperature" };
    case "reading": {
      const band = bandFor(event.score);
      return {
        id: event.seq,
        tone: event.score >= 45 ? "hit" : event.score < 10 ? "miss" : "info",
        title: `${event.title}: ${event.score}° ${band.label}`,
        detail: "Not it, but here's how close",
      };
    }
    case "repeat":
      return { id: event.seq, tone: "info", title: `${event.title} already has a reading`, detail: "Try another movie" };
    case "star":
      return { id: event.seq, tone: "info", title: `Also starring ${event.name}`, detail: null };
    case "clue":
      return { id: event.seq, tone: "info", title: `${CLUE_INFO[event.clue]?.label ?? "Clue"} revealed`, detail: null };
    case "timeout":
      return event.steal ? { id: event.seq, tone: "miss", title: "Time’s up!", detail: `${team(event.nextTeamId)} can steal` } : null;
    case "swapped":
      return { id: event.seq, tone: "info", title: "New movie", detail: "Same team, fresh names" };
    case "movies-recycled":
      return { id: event.seq, tone: "info", title: "All movies played", detail: "Reshuffling the list" };
    default:
      return null;
  }
}
