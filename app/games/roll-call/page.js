import { RollCallGame } from "@/features/roll-call/RollCallGame";

export const metadata = {
  title: "Roll Call",
  description: "Character names from a Telugu movie, read out one by one. Name the film with as few as you can.",
};

export default function RollCallPage() {
  return <RollCallGame />;
}
