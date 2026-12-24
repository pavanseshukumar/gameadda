import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("hi-lo");

export default function Layout({ children }) {
  // overflow-x-clip: whatever a screen holds (fanned cards, a BUSTED stamp), the page never scrolls sideways.
  return (
    <GameTheme slug="hi-lo" className="overflow-x-clip">
      {children}
    </GameTheme>
  );
}
