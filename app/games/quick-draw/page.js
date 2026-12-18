import { QuickDrawGame } from "@/features/quick-draw/QuickDrawGame";

export const metadata = {
  title: "Quick Draw",
  description: "A one-phone reflex knockout: two players, one screen, wait for green and tap first. Jump early and you lose the point.",
};

export default function QuickDrawPage() {
  return <QuickDrawGame />;
}
