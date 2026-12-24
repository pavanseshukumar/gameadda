import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("imposter");

export default function Layout({ children }) {
  return <GameTheme slug="imposter">{children}</GameTheme>;
}
