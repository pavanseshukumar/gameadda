"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ShuffleIcon } from "@/components/ui/icons";
import { GAME_SHELVES, GAME_TOPICS } from "@/lib/games/registry";

/**
 * The hub's games, on shelves by kind, with two filters above: All / Movies / Others
 * (what the game is about) and a "Solo only" switch. "Pick for us" opens a random game
 * from whatever is showing. The bar stays at the top of the screen while the shelves scroll,
 * and each shelf's name stays under it until that shelf's games have gone.
 *
 * Cards are rendered by the (server) page and passed in, so this only decides which
 * show, and where.
 *
 * @param {{ items: { slug: string, href: string, topic?: string, modes: string[], shelf: string, card: React.ReactNode }[] }} props
 */
export function GameGrid({ items }) {
  const router = useRouter();
  const [topic, setTopic] = useState("all");
  const [solo, setSolo] = useState(false);
  const barRef = useRef(null);
  const shelvesRef = useRef(null);

  // Filtering from halfway down: go back to the first shelf, or a shorter list would
  // leave you looking at the footer.
  const backToStart = () => {
    const hidden = barRef.current.getBoundingClientRect().bottom - shelvesRef.current.getBoundingClientRect().top;
    if (hidden > 0) window.scrollBy({ top: -hidden, behavior: "instant" });
  };

  const shown = items.filter((item) => (topic === "all" || (item.topic ?? "others") === topic) && (!solo || item.modes.includes("solo")));
  const shelves = GAME_SHELVES.map((shelf) => ({ ...shelf, games: shown.filter((item) => item.shelf === shelf.value) })).filter(
    (shelf) => shelf.games.length > 0,
  );
  const pick = () => router.push(randomFrom(shown).href);

  return (
    <>
      <div ref={barRef} className="hub-bar">
        {/* Phones: always one row, sharing the width left over by the shuffle button. */}
        <div className="flex gap-1.5 max-sm:min-w-0 max-sm:flex-1 sm:gap-2">
          <div role="radiogroup" aria-label="Show games about" className="flex flex-[3_1_auto] gap-1.5 sm:gap-2">
            {GAME_TOPICS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={option.value === topic}
                onClick={() => {
                    setTopic(option.value);
                    backToStart();
                  }}
                className="hub-filter"
              >
                {option.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={solo}
            onClick={() => {
              setSolo(!solo);
              backToStart();
            }}
            className="hub-filter"
          >
            Solo only
          </button>
        </div>
        <button type="button" onClick={pick} disabled={shown.length === 0} aria-label="Pick for us" title="Pick for us" className="hub-pick sm:ml-auto">
          <ShuffleIcon size={20} strokeWidth={2.5} /> <span className="max-sm:hidden">Pick for us</span>
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} games showing
      </p>

      <div ref={shelvesRef}>
        {shelves.map((shelf) => (
          <section key={shelf.value} aria-labelledby={`shelf-${shelf.value}`} className="pt-4 pb-4 sm:pt-5 sm:pb-6">
            <h2 id={`shelf-${shelf.value}`} className="hub-shelf-title font-display text-xl font-semibold tracking-tight sm:text-2xl">
              {shelf.label}
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
              {shelf.games.map((item, i) => (
                <li key={item.slug} className={`hub-cell ${cellSpan(i, shelf.games.length)}`}>
                  {item.card}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/** Widens the first cards just enough that a shelf never ends in a gap: 2 columns on phones, 4 from `md`. */
function cellSpan(i, count) {
  const phone = i < count % 2 ? "col-span-2" : "";
  const wide = i < (4 - (count % 4)) % 4 ? "md:col-span-2" : "md:col-span-1";
  return `${phone} ${wide}`;
}
