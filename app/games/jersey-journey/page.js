import { JourneyGame } from "@/features/cricket/JourneyGame";

export const metadata = {
  title: "Jersey Journey",
  description: "The IPL teams a player turned out for, one at a time. Name the player.",
};

export default function Page() {
  return <JourneyGame />;
}
