import { StopAtTenGame } from "@/features/stop-at-ten/StopAtTenGame";

export const metadata = {
  title: "Stop at 10",
  description: "How long is ten seconds? Start a hidden clock and stop it when you think it’s time. Closest wins; twists hide the clock or tick off the beat.",
};

export default function StopAtTenPage() {
  return <StopAtTenGame />;
}
