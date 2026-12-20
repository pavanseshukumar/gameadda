import { DumbCharadesGame } from "@/features/dumb-charades/DumbCharadesGame";

export const metadata = {
  title: "Dumb Charades",
  description: "Act out Telugu films from 2000 on without a word, and get your team to shout the title before time runs out.",
};

export default function DumbCharadesPage() {
  return <DumbCharadesGame />;
}
