import { CodeBreakerGame } from "@/features/code-breaker/CodeBreakerGame";

export const metadata = {
  title: "Code Breaker",
  description: "Crack the phone’s secret colour code from exact and near clues, together or as a race.",
};

export default function Page() {
  return <CodeBreakerGame />;
}
