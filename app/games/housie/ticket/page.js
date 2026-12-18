import { Suspense } from "react";
import { TicketSheet } from "@/features/housie/TicketSheet";

export const metadata = {
  title: "Housie ticket",
  description: "Your Housie ticket. Tap numbers off as they're called.",
};

/** Reads the ticket from the link: `?s=SEED&t=1,2&n=Name`. */
async function TicketFromLink({ searchParams }) {
  const params = await searchParams;
  const one = (v) => (Array.isArray(v) ? v[0] : v) ?? "";
  const seed = Number.parseInt(one(params.s), 10);
  const ticketNos = one(params.t)
    .split(",")
    .map((t) => Number.parseInt(t, 10))
    .filter((t) => Number.isInteger(t) && t > 0 && t < 1000)
    .slice(0, 6);
  const name = one(params.n).slice(0, 30);

  if (!Number.isInteger(seed) || seed < 0 || ticketNos.length === 0) {
    return (
      <main className="stage mx-auto w-full max-w-xl px-4 pt-10">
        <h1 className="font-display text-3xl font-extrabold">That ticket link looks broken</h1>
        <p className="mt-3 text-muted">Ask the caller to send it again from the Tickets screen.</p>
      </main>
    );
  }
  return <TicketSheet seed={seed} ticketNos={ticketNos} name={name} />;
}

export default function HousieTicketPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="stage min-h-dvh" aria-busy="true" />}>
      <TicketFromLink searchParams={searchParams} />
    </Suspense>
  );
}
