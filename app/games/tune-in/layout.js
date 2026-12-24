import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("tune-in");

export default function Layout({ children }) {
  return <GameTheme slug="tune-in">{children}</GameTheme>;
}
