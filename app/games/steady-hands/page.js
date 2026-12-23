import { SteadyHandsGame } from "@/features/steady-hands/SteadyHandsGame";

export const metadata = {
  title: "Steady Hands",
  description: "Pass the phone round the circle without letting the tilting marble touch the edge. Every pass shrinks the circle. Last steady pair of hands wins.",
};

export default function SteadyHandsPage() {
  return <SteadyHandsGame />;
}
