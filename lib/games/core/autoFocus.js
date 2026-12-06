"use client";

import { useEffect } from "react";

/**
 * True on a computer with a mouse or trackpad, where putting the cursor in a text
 * box straight away saves a click. False on phones and tablets: focusing a text
 * box there pops the on-screen keyboard up over the game, so it should only open
 * when the player taps the box themselves.
 */
export function canAutoFocusText() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/**
 * Focus `ref`'s text box when it mounts, but only on a computer
 * (see `canAutoFocusText`). Use instead of `autoFocus` on text inputs.
 */
export function useDesktopAutoFocus(ref) {
  useEffect(() => {
    if (!canAutoFocusText()) return;
    // A frame later, so a <dialog> opening around the box doesn't take the focus back.
    const frame = requestAnimationFrame(() => ref.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [ref]);
}

/**
 * Ref for a dialog's heading (give it `tabIndex={-1}`): marks it as where the
 * dialog's focus starts. Without it, opening a <dialog> can put the cursor in its
 * first text box, which pops the phone keyboard up before the player asked for it.
 */
export function dialogStartRef(el) {
  el?.setAttribute("autofocus", "");
}
