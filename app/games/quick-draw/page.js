import { QuickDrawGame } from "@/features/quick-draw/QuickDrawGame";

export const metadata = {
  title: "Quick Draw",
  description: "A one-phone reflex game for up to four: wait for green and tap first. Jump early and you sit the draw out.",
};

export default function QuickDrawPage() {
  return <QuickDrawGame />;
}
