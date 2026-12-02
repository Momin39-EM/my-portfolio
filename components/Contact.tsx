"use client";

import { useState } from "react";
import { profile } from "@/lib/profile";
import Section from "./Section";

type Status = { kind: "idle" | "sending" | "ok" | "error"; msg?: string };

export default function Contact() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/py/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const detail = Array.isArray(body.detail)
          ? body.detail.map((d: { msg: string }) => d.msg.replace("Value error, ", "")).join(", ")
          : body.detail;
        throw new Error(detail || "Something went wrong.");
      }
      form.reset();
      setStatus({ kind: "ok", msg: "Thanks! I'll get back to you soon." });
    } catch (err) {
      setStatus({ kind: "error", msg: (err as Error).message });
    }
  }

  const input =
    "w-full rounded-lg border border-white/10 bg-ink-950/60 px-4 py-3 text-white placeholder:text-slate-500 outline-none transition focus:border-accent/60 focus:ring-2 focus:ring-accent/20";

  return (
    <Section id="contact" eyebrow="05 · Contact" title="Let's work together">
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <p className="text-lg leading-relaxed text-slate-400">
            I&apos;m interested in ML engineering, LLM/RAG systems and backend roles. If you have a
            project or an opening, send me a message, or email me directly.
          </p>
          <a href={`mailto:${profile.email}`} className="mt-6 inline-block text-xl font-medium text-gradient">
            {profile.email}
          </a>
          <p className="mt-2 text-slate-500">{profile.location}</p>
        </div>

        <form onSubmit={onSubmit} className="card space-y-4 p-6">
          <input name="name" required minLength={2} placeholder="Your name" className={input} />
          <input name="email" type="email" required placeholder="you@company.com" className={input} />
          <textarea name="message" required minLength={10} rows={5} placeholder="Your message" className={input} />
          {/* honeypot */}
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <button
            disabled={status.kind === "sending"}
            className="w-full rounded-lg bg-gradient-to-r from-accent to-accent-2 px-5 py-3 font-medium text-ink-950 transition hover:brightness-110 disabled:opacity-60"
          >
            {status.kind === "sending" ? "Sending…" : "Send message"}
          </button>
          {status.msg && (
            <p className={`text-sm ${status.kind === "ok" ? "text-accent" : "text-red-400"}`}>{status.msg}</p>
          )}
        </form>
      </div>
    </Section>
  );
}
