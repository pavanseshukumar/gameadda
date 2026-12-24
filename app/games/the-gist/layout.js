import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("the-gist");

export default function Layout({ children }) {
  return <GameTheme slug="the-gist">{children}</GameTheme>;
}
