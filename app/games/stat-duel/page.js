import { StatDuelGame } from "@/features/cricket/StatDuelGame";

export const metadata = {
  title: "Stat Duel",
  description: "Two IPL players, one career number. Call higher or lower.",
};

export default function Page() {
  return <StatDuelGame />;
}
