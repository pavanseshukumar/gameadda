"use client";

import { useState } from "react";
import { playedStore } from "@/lib/games/core/createPersistentStore";
import { useGameStore } from "@/lib/games/core/useGameStore";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ShuffleIcon } from "@/components/ui/icons";

/**
 * On a setup screen: how many films, songs or words this device has already played in the
 * game, with a button to let them come up again. Shows nothing for a game that doesn't keep
 * track (see `played` in createPersistentStore), or before anything has been played.
 *
 * @param {{ slug: string | null }} props
 */
export function PlayedReset({ slug }) {
  const store = playedStore(`gameadda:${slug}`);
  return store ? <Played key={slug} store={store} /> : null;
}

function Played({ store }) {
  const [state] = useGameStore(store);
  const [asking, setAsking] = useState(false);
  const [done, setDone] = useState(false);
  const { ids, one, many } = store.played;
  const count = state?.[ids]?.length ?? 0;
  if (!count && !done) return null;

  const noun = count === 1 ? one : many;
  return (
    <section className="card flex items-center justify-between gap-4 rounded-2xl px-5 py-4 sm:px-7" aria-labelledby="played-heading">
      <div className="min-w-0" role="status">
        <h2 id="played-heading" className="font-display text-base font-semibold tracking-tight sm:text-lg">
          {count ? `${count.toLocaleString()} ${noun} already played` : "All reset"}
        </h2>
        <p className="text-sm text-muted">{count ? `Kept out so ${many} don’t repeat.` : `Any of the ${many} can come up again, in a new order.`}</p>
      </div>
      {count ? (
        <button type="button" className="btn btn-secondary h-11 shrink-0 px-4 text-sm" onClick={() => setAsking(true)}>
          <ShuffleIcon size={16} /> Reset
        </button>
      ) : null}
      <ConfirmDialog
        open={asking}
        title={`Reset played ${many}?`}
        body={`The ${count.toLocaleString()} ${noun} you’ve played in this game can come up again, in a new order. Your names and settings stay.`}
        confirmLabel="Reset"
        onCancel={() => setAsking(false)}
        onConfirm={() => {
          store.resetPlayed();
          setAsking(false);
          setDone(true);
        }}
      />
    </section>
  );
}
