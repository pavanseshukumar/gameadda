import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("odd-one-out");

export default function Layout({ children }) {
  return <GameTheme slug="odd-one-out">{children}</GameTheme>;
}
