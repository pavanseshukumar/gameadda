import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("lost-in-translation");

export default function Layout({ children }) {
  return <GameTheme slug="lost-in-translation">{children}</GameTheme>;
}
