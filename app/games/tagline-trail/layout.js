import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("tagline-trail");

export default function Layout({ children }) {
  return <GameTheme slug="tagline-trail">{children}</GameTheme>;
}
