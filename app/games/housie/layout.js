import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("housie");

export default function Layout({ children }) {
  return <GameTheme slug="housie">{children}</GameTheme>;
}
