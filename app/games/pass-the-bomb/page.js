import { PassTheBombGame } from "@/features/pass-the-bomb/PassTheBombGame";

export const metadata = {
  title: "Pass the Bomb",
  description: "A one-phone party game: answer the challenge, pass the phone, and don’t be holding it when the secret fuse runs out.",
};

export default function PassTheBombPage() {
  return <PassTheBombGame />;
}
