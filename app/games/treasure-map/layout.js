import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("treasure-map");

export default function Layout({ children }) {
  return <GameTheme slug="treasure-map">{children}</GameTheme>;
}
