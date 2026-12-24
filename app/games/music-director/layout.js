import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("music-director");

export default function Layout({ children }) {
  return <GameTheme slug="music-director">{children}</GameTheme>;
}
