import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("stop-at-ten");

export default function Layout({ children }) {
  return <GameTheme slug="stop-at-ten">{children}</GameTheme>;
}
