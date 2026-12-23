import { HumItGame } from "@/features/hum-it/HumItGame";

export const metadata = {
  title: "Hum It",
  description: "One player hums a Telugu film song with no words, the team shouts guesses, and the other teams can steal.",
};

export default function HumItPage() {
  return <HumItGame />;
}
