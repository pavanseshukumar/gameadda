import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("jumble-rumble");

export default function Layout({ children }) {
  return <GameTheme slug="jumble-rumble">{children}</GameTheme>;
}
