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

/**
 * When the phone's keyboard opens, scroll so `el` sits just above it. Browsers
 * only make sure the caret is visible; this keeps the whole answer row (and any
 * suggestions above it) in view.
 */
function keepAboveKeyboard(el) {
  const vv = typeof window === "undefined" ? null : window.visualViewport;
  if (!vv || !el) return () => {};
  const fit = () => {
    const rect = el.getBoundingClientRect();
    const top = vv.offsetTop + 8;
    const bottom = vv.offsetTop + vv.height - 12;
    if (rect.bottom > bottom) window.scrollBy({ top: rect.bottom - bottom });
    else if (rect.top < top) window.scrollBy({ top: rect.top - top });
  };
  const timer = setTimeout(fit, 350); // after the keyboard has slid up
  vv.addEventListener("resize", fit);
  return () => {
    clearTimeout(timer);
    vv.removeEventListener("resize", fit);
  };
}

/**
 * The answer box and its Guess button, in the page (not docked), so the phone's
 * keyboard never covers anything fixed to the bottom of the screen. `above` renders
 * just above the box (e.g. tap-to-guess suggestions), so it stays in view while typing.
 * `shakeKey` changes on a wrong guess to shake the row.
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
 *   onFocusChange?: (focused: boolean) => void,
 *   className?: string,
 * }} props
 */
export function GuessInput({ guess, focusKey = null, inputRef = null, id, label = "Your answer", disabled = false, placeholder = "Type your answer", shakeKey = null, above = null, onFocusChange, className = "" }) {
  const ownRef = useRef(null);
  const boxRef = inputRef ?? ownRef;
  const rowRef = useRef(null);
  const formRef = useRef(null);
  const stopRef = useRef(() => {});
  useEffect(() => () => stopRef.current(), []);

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
          value={guess.value}
          onChange={(e) => guess.setValue(e.target.value)}
          onFocus={() => {
            stopRef.current();
            stopRef.current = keepAboveKeyboard(rowRef.current);
            onFocusChange?.(true);
          }}
          onBlur={() => {
            stopRef.current();
            stopRef.current = () => {};
            onFocusChange?.(false);
          }}
          disabled={disabled}
          placeholder={placeholder}
          className="field h-12 min-w-0 flex-1 px-4 text-base font-medium sm:h-14 sm:text-lg"
        />
        <button
          type="submit"
          // Keep the focus (and the phone's keyboard) in the box when Guess is tapped.
          onPointerDown={(e) => document.activeElement === boxRef.current && e.preventDefault()}
          className="btn btn-primary h-12 shrink-0 px-5 text-base sm:h-14 sm:px-7" disabled={disabled || !guess.value.trim()}>
          Guess
        </button>
      </form>
    </div>
  );
}
