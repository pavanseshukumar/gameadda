const TILT = [-1.5, 1.2, 1, -1.2];

/**
 * The four films as prints on the table, two by two. While spotting they're
 * buttons; afterwards `oddId` gets a red pencil ring and `pickedId` (a wrong
 * tap) is crossed out. `faceDown` shows four blank backs on the ready card.
 */
export function FilmGrid({ films, onPick, oddId = null, pickedId = null, disabled = false, faceDown = false, className = "" }) {
  return (
    <ul className={`grid grid-cols-2 gap-2.5 sm:gap-4 ${className}`}>
      {films.map((film, i) => {
        const odd = film.id === oddId;
        const wrong = pickedId && film.id === pickedId && !odd;
        const body = faceDown ? (
          <span className="font-display text-2xl font-bold text-subtle">?</span>
        ) : (
          <>
            <span className="font-display text-[clamp(0.8rem,3.9vw,1.05rem)] font-bold leading-tight tracking-tight [overflow-wrap:break-word] hyphens-auto sm:text-xl">{film.title}</span>
            {film.year ? <span className="mt-1 text-xs font-semibold tabular-nums text-subtle sm:text-sm">{film.year}</span> : null}
          </>
        );
        const classes = `odd-print relative flex w-full flex-col items-center justify-center rounded-2xl px-3 text-center ${
          faceDown ? "odd-print-back h-16" : "min-h-24 py-3 sm:min-h-32"
        } ${odd ? "odd-print-ring" : ""} ${wrong ? "odd-print-wrong" : ""}`;
        return (
          <li key={film.id} style={{ rotate: `${TILT[i % TILT.length]}deg` }}>
            {onPick && !faceDown ? (
              <button type="button" className={`${classes} odd-print-button`} disabled={disabled} onClick={() => onPick(film.id)}>
                {body}
              </button>
            ) : (
              <div className={classes} aria-label={odd ? `${film.title}, the odd one out` : undefined}>
                {body}
                {odd ? <span className="odd-tag">Odd one</span> : null}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
