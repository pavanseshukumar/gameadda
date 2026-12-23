import { TheGistGame } from "@/features/the-gist/TheGistGame";

export const metadata = {
  title: "The Gist",
  description: "Read a short gist of a Telugu movie, or of one scene from it, and name the film before the clock (and your points) run down.",
};

export default function TheGistPage() {
  return <TheGistGame />;
}
