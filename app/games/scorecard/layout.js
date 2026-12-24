import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("scorecard");

export default function Layout({ children }) {
  return <GameTheme slug="scorecard">{children}</GameTheme>;
}
