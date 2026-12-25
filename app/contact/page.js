import Link from "next/link";
import { ContactForm } from "@/components/info/ContactForm";
import { InfoPage } from "@/components/info/InfoPage";

export const metadata = {
  title: "Contact",
  description: "Report a mistake, suggest a game, or ask PlayGarage about privacy or copyright.",
};

export default function ContactPage() {
  return (
    <InfoPage title="Contact us" intro="Found a mistake, got an idea for a game, or have a question about privacy or copyright? Send us a message.">
      <ContactForm />
      <p className="info-text text-sm text-muted">
        We use what you send only to deal with your message. Read the <Link href="/privacy">privacy policy</Link>.
      </p>
    </InfoPage>
  );
}
