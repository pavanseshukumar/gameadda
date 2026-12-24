import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("jersey-journey");

export default function Layout({ children }) {
  return <GameTheme slug="jersey-journey">{children}</GameTheme>;
}
