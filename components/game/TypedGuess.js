"use client";

import { useEffect, useRef, useState } from "react";
import { canAutoFocusText } from "@/lib/games/core/autoFocus";

const MAX_LENGTH = 60;

/**
 * A typed answer, entered with the device's own keyboard (so titles with
 * apostrophes, hyphens, digits or accents can be typed).
 *
 * `enabled`: the turn is running (guesses are only sent then).
 * `resetKey` clears the box when it changes (a new card, or a steal).
 *
 * @param {{ enabled: boolean, onSubmit: (text: string) => void, resetKey?: string }} options
 */
export function useTypedGuess({ enabled, onSubmit, resetKey = "" }) {
  const [value, setValue] = useState("");
  const [lastReset, setLastReset] = useState(resetKey);
  if (lastReset !== resetKey) {
    setLastReset(resetKey);
    setValue("");
  }

  const submit = () => {
    const text = value.trim();
    if (!enabled || !text) return;
    onSubmit(text);
    setValue("");
  };
  const clear = () => setValue("");

  return { value, setValue, submit, clear };
}

const NOT_KEEPING = { fit: () => {}, stop: () => {} };

/**
 * When the phone's keyboard opens, scroll so `el` sits just above it. Browsers
 * only make sure the caret is visible; this keeps the whole answer row (and any
 * suggestions around it) in view. Call `fit` when `el` changes height, `stop` when done.
 *
 * `listBelow`: the suggestions open under the box, often the last thing on the page, so
 * this also makes room to scroll them up past the keyboard. The box itself never leaves
 * the top of the screen for them.
 */
function keepAboveKeyboard(el, listBelow) {
  const vv = typeof window === "undefined" ? null : window.visualViewport;
  if (!vv || !el) return NOT_KEEPING;
  const fit = () => {
    if (listBelow) el.style.marginBottom = `${Math.max(0, window.innerHeight - vv.height)}px`;
    const rect = el.getBoundingClientRect();
    const top = vv.offsetTop + 8;
    const bottom = vv.offsetTop + vv.height - 12;
    if (rect.bottom > bottom) window.scrollBy({ top: listBelow ? Math.min(rect.bottom - bottom, rect.top - top) : rect.bottom - bottom });
    else if (rect.top < top) window.scrollBy({ top: rect.top - top });
  };
  const timer = setTimeout(fit, 350); // after the keyboard has slid up
  vv.addEventListener("resize", fit);
  return {
    fit,
    stop: () => {
      clearTimeout(timer);
      vv.removeEventListener("resize", fit);
      if (listBelow) el.style.marginBottom = "";
    },
  };
}

/**
 * The answer box and its Guess button, in the page (not docked), so the phone's
 * keyboard never covers anything fixed to the bottom of the screen. `above` renders
 * just above the box (e.g. tap-to-guess suggestions), so it stays in view while typing.
 * `shakeKey` changes on a wrong guess to shake the row.
 *
 * `suggestions` lists answers under the box while it's being typed in: tap one, or arrow
 * down to it and press Enter, and `onPick` gets it. Enter on its own still sends what was
 * typed. Leave it out for a plain box; an empty list is a box with nothing to suggest yet.
 *
 * On a computer the cursor goes into the box when it's enabled and again when
 * `focusKey` changes (e.g. after a guess). On phones it never focuses itself, so
 * the keyboard only opens when the player taps the box. `inputRef` (optional)
 * lets the screen focus it too, e.g. when the answer tiles are tapped.
 *
 * @param {{
 *   guess: { value: string, setValue: (text: string) => void, submit: () => void },
 *   focusKey?: unknown,
 *   inputRef?: { current: HTMLInputElement | null },
 *   id: string,
 *   label?: string,
 *   disabled?: boolean,
 *   placeholder?: string,
 *   shakeKey?: string | null,
 *   above?: import("react").ReactNode,
 *   suggestions?: { id: string, label: string, detail?: string }[],
 *   onPick?: (suggestion: { id: string, label: string }) => void,
 *   onFocusChange?: (focused: boolean) => void,
 *   className?: string,
 * }} props
 */
export function GuessInput({ guess, focusKey = null, inputRef = null, id, label = "Your answer", disabled = false, placeholder = "Type your answer", shakeKey = null, above = null, suggestions = null, onPick, onFocusChange, className = "" }) {
  const ownRef = useRef(null);
  const boxRef = inputRef ?? ownRef;
  const rowRef = useRef(null);
  const formRef = useRef(null);
  const keeperRef = useRef(NOT_KEEPING);
  useEffect(() => () => keeperRef.current.stop(), []);

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const options = open && !disabled ? (suggestions ?? []) : [];
  const listId = `${id}-suggestions`;
  // The list grew or shrank: keep it clear of the keyboard.
  useEffect(() => {
    if (options.length) keeperRef.current.fit();
  }, [options.length]);

  const pick = (option) => {
    setActive(-1);
    onPick?.(option);
  };
  const onKeyDown = (e) => {
    if (!options.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      // −1 is the box itself: up from the first option goes back to what was typed.
      setActive((i) => Math.max(-1, Math.min(options.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (e.key === "Enter" && options[active]) {
      e.preventDefault();
      pick(options[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };
  const combobox = suggestions
    ? {
        role: "combobox",
        "aria-autocomplete": "list",
        "aria-expanded": options.length > 0,
        "aria-controls": listId,
        "aria-activedescendant": options[active] ? `${listId}-${active}` : undefined,
        onKeyDown,
      }
    : null;

  useEffect(() => {
    if (!disabled && canAutoFocusText()) boxRef.current?.focus();
  }, [disabled, focusKey, boxRef]);

  // Shake in place on a wrong guess: remounting the box would close the phone's keyboard.
  useEffect(() => {
    const form = formRef.current;
    if (!shakeKey || !form) return;
    form.classList.remove("anim-shake");
    void form.offsetWidth; // restart the animation
    form.classList.add("anim-shake");
  }, [shakeKey]);

  return (
    <div ref={rowRef} className={`mx-auto w-full max-w-2xl scroll-mb-4 ${className}`}>
      {above}
      <form
        ref={formRef}
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          guess.submit();
        }}
      >
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <input
          ref={boxRef}
          id={id}
          name={id}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="send"
          maxLength={MAX_LENGTH}
          {...combobox}
          value={guess.value}
          onChange={(e) => {
            guess.setValue(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => {
            keeperRef.current.stop();
            keeperRef.current = keepAboveKeyboard(rowRef.current, Boolean(suggestions));
            setOpen(true);
            onFocusChange?.(true);
          }}
          onBlur={() => {
            keeperRef.current.stop();
            keeperRef.current = NOT_KEEPING;
            setOpen(false);
            onFocusChange?.(false);
          }}
          disabled={disabled}
          placeholder={placeholder}
          className="field h-12 min-w-0 flex-1 px-4 text-base font-medium"
        />
        <button
          type="submit"
          // Keep the focus (and the phone's keyboard) in the box when Guess is tapped.
          onPointerDown={(e) => document.activeElement === boxRef.current && e.preventDefault()}
          className="btn btn-primary h-12 shrink-0 px-5 text-base sm:px-7" disabled={disabled || !guess.value.trim()}>
          Guess
        </button>
      </form>
      {options.length ? (
        <ul id={listId} role="listbox" aria-label="Suggestions" className="guess-list mt-2 rounded-2xl p-1.5">
          {options.map((option, i) => (
            <li
              key={option.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className="guess-option"
              // Keep the focus (and the phone's keyboard) in the box when an option is tapped.
              onPointerDown={(e) => e.preventDefault()}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(option)}
            >
              <span className="min-w-0 truncate font-medium">{option.label}</span>
              {option.detail ? <span className="shrink-0 text-xs text-subtle">{option.detail}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
