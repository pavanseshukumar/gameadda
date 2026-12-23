import { TheGistGame } from "@/features/the-gist/TheGistGame";

export const metadata = {
  title: "The Gist",
  description: "Read a Telugu movie's story in a few lines, every name blanked out, and name the film before the clock (and your points) run down.",
};

export default function TheGistPage() {
  return <TheGistGame />;
}
