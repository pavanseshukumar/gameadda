/** Map the engine's latest event to a toast message. */
export function feedbackFromEvent(state, event) {
  if (!event) return null;
  switch (event.type) {
    case "spotted":
      return { id: event.seq, tone: "hit", title: `Spotted it! +${event.points}`, detail: "Bonus: name the link" };
    case "links-recycled":
      return { id: event.seq, tone: "info", title: "All links played", detail: "Reshuffling the list" };
    default:
      return null;
  }
}
