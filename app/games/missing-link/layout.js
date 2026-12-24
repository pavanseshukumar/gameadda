import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("missing-link");

export default function Layout({ children }) {
  return <GameTheme slug="missing-link">{children}</GameTheme>;
}
