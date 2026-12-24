import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("cast-list");

export default function Layout({ children }) {
  return <GameTheme slug="cast-list">{children}</GameTheme>;
}
