import { FingerTangleGame } from "@/features/finger-tangle/FingerTangleGame";

export const metadata = {
  title: "Finger Tangle",
  description: "Everyone’s fingers on one screen: put a finger on your dot, keep it there, and move when told. Let go and you’re out.",
};

export default function Page() {
  return <FingerTangleGame />;
}
