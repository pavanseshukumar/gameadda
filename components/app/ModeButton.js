"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { getMode, subscribeMode, toggleMode } from "./mode";

/**
 * Switches between light and dark. Both icons are in the page and CSS shows the right one,
 * so it's correct from the first paint, before React knows the mode.
 */
export function ModeButton({ className = "btn btn-ghost size-11", size = 20 }) {
  const dark = useSyncExternalStore(subscribeMode, getMode, () => "light") === "dark";
  return (
    <button type="button" className={className} onClick={toggleMode} aria-label="Dark mode" aria-pressed={dark} title={dark ? "Light mode" : "Dark mode"}>
      <MoonIcon size={size} className="mode-moon" />
      <SunIcon size={size} className="mode-sun" />
    </button>
  );
}
