/**
 * A Housie ticket: 3 rows × 9 columns. Called numbers are shaded; `marks` (a
 * player's own dabs on the ticket page) get a dab ring, and with `onToggle`
 * the numbers are buttons. `prizeCells` outlines the numbers a prize used.
 */
export function Ticket({ ticket, ticketNo, called = null, marks = null, onToggle, label, compact = false, className = "" }) {
  return (
    <figure className={`housie-ticket ${compact ? "housie-ticket-compact" : ""} ${className}`}>
      <figcaption className="flex items-baseline justify-between px-1 pb-1.5 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-subtle">
        <span>{label ?? "Ticket"}</span>
        <span className="tabular-nums">No. {ticketNo}</span>
      </figcaption>
      <div className="housie-grid" aria-label={`Ticket ${ticketNo}`} role="group">
        {ticket.map((row, r) => (
          <div key={r} className="contents">
            {row.map((n, c) => {
              if (n === null) return <span key={c} className="housie-cell housie-blank" aria-hidden="true" />;
              const isCalled = called?.has(n) ?? false;
              const isMarked = marks?.has(n) ?? false;
              const cls = `housie-cell housie-num ${isCalled ? "is-called" : ""} ${isMarked ? "is-marked" : ""}`;
              return onToggle ? (
                <button
                  key={c}
                  type="button"
                 
                  className={cls}
                  aria-pressed={isMarked}
                  aria-label={`${n}${isMarked ? ", marked" : ""}`}
                  onClick={() => onToggle(n)}
                >
                  {n}
                </button>
              ) : (
                <span key={c} className={cls} aria-label={`${n}${isCalled ? ", called" : ""}`}>
                  {n}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </figure>
  );
}
