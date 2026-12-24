import { GameArt } from "@/components/hub/GameArt";

/** A game's hub drawing on a small tile of its own colour. */
export function GameTile({ game, className = "w-14" }) {
  return (
    <span className={`night-tile hue-${game.color} ${className}`} aria-hidden="true">
      <GameArt slug={game.slug} className="w-full" />
    </span>
  );
}
