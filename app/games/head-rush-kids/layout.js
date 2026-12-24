import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("head-rush-kids");

export default function Layout({ children }) {
  return <GameTheme slug="head-rush-kids">{children}</GameTheme>;
}
