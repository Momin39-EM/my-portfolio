import { profile } from "@/lib/profile";
import Section from "./Section";
import Rich from "./Rich";

export default function Activities() {
  return (
    <Section id="leadership" eyebrow="05 · Leadership" title="Leadership & activities">
      <ul className="grid gap-4 sm:grid-cols-2">
        {profile.activities.map((a) => (
          <li key={a} className="card flex gap-3 p-5">
            <svg viewBox="0 0 20 20" className="mt-1 h-4 w-4 shrink-0 text-accent" fill="currentColor" aria-hidden>
              <path d="M7.6 14.6 3.5 10.5l1.4-1.4 2.7 2.7 7.5-7.5 1.4 1.4z" />
            </svg>
            <span className="leading-relaxed text-slate-400">
              <Rich text={a} />
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
