import { PageTheme } from "@/components/game/PageTheme";

export const viewport = {
  themeColor: "#fbf1df",
};

/** Wraps every screen of the game (and the player's ticket page) in its theme. */
export default function Layout({ children }) {
  return (
    <div className="game-theme theme-tambola flex min-h-dvh flex-1 flex-col">
      <PageTheme name="tambola" />
      {children}
    </div>
  );
}
