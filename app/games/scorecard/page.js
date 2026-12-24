import { ScorecardGame } from "@/features/cricket/ScorecardGame";

export const metadata = {
  title: "Scorecard",
  description: "An IPL player's career in numbers. Name the player.",
};

export default function Page() {
  return <ScorecardGame />;
}
