import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("frozen-brains");

export default function Layout({ children }) {
  return <GameTheme slug="frozen-brains">{children}</GameTheme>;
}
