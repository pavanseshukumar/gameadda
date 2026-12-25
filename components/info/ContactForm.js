"use client";

import { useState } from "react";

/**
 * Messages go to Netlify Forms (the site's dashboard on Netlify, under Forms). Netlify finds
 * the form by reading public/__forms.html when the site is deployed, so the two must have the
 * same field names. It only works on Netlify: `npm run dev` has nothing to receive it.
 */
const FORM_NAME = "contact";
const FORM_FILE = "/__forms.html";
const TOPICS = ["A mistake in a game", "An idea", "Privacy", "Copyright", "Something else"];

export function ContactForm() {
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed

  const send = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    try {
      const response = await fetch(FORM_FILE, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString(),
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) throw new Error(`${response.status}`);
      setStatus("sent");
    } catch {
      setStatus("failed"); // what they typed is still in the form
    }
  };

  if (status === "sent") {
    return (
      <section className="card p-5 sm:p-6" role="status">
        <h2 className="font-display text-xl font-semibold tracking-tight">Message sent</h2>
        <p className="mt-1 text-muted">Thank you. If you left an email address, we can reply to you there.</p>
        <button type="button" className="btn btn-secondary mt-4 h-11 px-5" onClick={() => setStatus("idle")}>
          Send another
        </button>
      </section>
    );
  }

  const sending = status === "sending";
  return (
    <form name={FORM_NAME} method="post" action={FORM_FILE} onSubmit={send} className="card flex max-w-2xl flex-col gap-5 p-4 sm:p-6">
      <input type="hidden" name="form-name" value={FORM_NAME} />
      {/* A trap for spam programs, which fill in every field. */}
      <p hidden>
        <label>
          Leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <Field id="topic" label="What is it about?">
        <select id="topic" name="topic" required defaultValue="" className="field h-12 w-full px-3 text-base">
          <option value="" disabled>
            Choose one
          </option>
          {TOPICS.map((topic) => (
            <option key={topic}>{topic}</option>
          ))}
        </select>
      </Field>

      <Field id="message" label="Message" note="If it’s about a game, tell us which one.">
        <textarea id="message" name="message" required rows={6} maxLength={4000} aria-describedby="message-note" className="field w-full px-3 py-2.5 text-base" />
      </Field>

      <Field id="name" label="Your name (optional)">
        <input id="name" name="name" autoComplete="name" maxLength={80} className="field h-12 w-full px-3 text-base" />
      </Field>

      <Field id="email" label="Your email (optional)" note="We need it if you want a reply.">
        <input id="email" name="email" type="email" autoComplete="email" maxLength={200} aria-describedby="email-note" className="field h-12 w-full px-3 text-base" />
      </Field>

      {status === "failed" ? (
        <p role="alert" className="font-medium text-miss">
          Your message wasn’t sent. Check your connection and try again. What you typed is still here.
        </p>
      ) : null}

      <button type="submit" disabled={sending} className="btn btn-primary h-12 w-full px-8 text-base sm:w-fit">
        {sending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

function Field({ id, label, note, children }) {
  return (
    <div>
      <label htmlFor={id} className="font-display font-semibold">
        {label}
      </label>
      {note ? (
        <p id={`${id}-note`} className="text-sm text-muted">
          {note}
        </p>
      ) : null}
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
