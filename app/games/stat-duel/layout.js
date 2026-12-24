import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("stat-duel");

export default function Layout({ children }) {
  return <GameTheme slug="stat-duel">{children}</GameTheme>;
}
