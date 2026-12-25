"use client";

import { useState, useSyncExternalStore } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { installWay, promptInstall, subscribeInstall } from "./install";

/** "Install app" on the hub's banner. Only there when this browser can do it and hasn't yet. */
export function InstallButton() {
  const way = useSyncExternalStore(subscribeInstall, installWay, () => null);
  const [steps, setSteps] = useState(false);
  if (!way) return null;
  return (
    <>
      <button type="button" className="hub-install" onClick={() => (way === "prompt" ? promptInstall() : setSteps(true))}>
        Install app
      </button>
      <Dialog open={steps} onClose={() => setSteps(false)} labelledBy="install-title">
        <h2 id="install-title" className="font-display text-xl font-semibold tracking-tight">
          Put PlayGarage on your home screen
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>
            Tap the <strong className="font-semibold">Share</strong> button in your browser’s bar.
          </li>
          <li>
            Scroll down and tap <strong className="font-semibold">Add to Home Screen</strong>.
          </li>
          <li>
            Tap <strong className="font-semibold">Add</strong>.
          </li>
        </ol>
        <p className="mt-3 text-sm text-muted">It opens full screen, and most games work without internet.</p>
        <button type="button" className="btn btn-primary mt-5 h-12 w-full text-base" onClick={() => setSteps(false)}>
          Got it
        </button>
      </Dialog>
    </>
  );
}
