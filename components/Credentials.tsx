import { profile } from "@/lib/profile";
import Section from "./Section";
import { Arrow } from "./Icons";

export default function Credentials() {
  const pub = profile.publication;
  return (
    <Section id="research" eyebrow="04 · Research & Education" title="Publication and education">
      <div className="grid gap-6 lg:grid-cols-5">
        <a
          href={`https://doi.org/${pub.doi}`}
          target="_blank"
          rel="noreferrer"
          className="card group p-6 lg:col-span-3"
        >
          <span className="inline-block rounded-md bg-gold/10 px-2.5 py-1 font-mono text-xs text-gold">
            IEEE · Conference paper · {pub.year}
          </span>
          <h3 className="mt-4 text-xl font-semibold leading-snug text-white">{pub.title}</h3>
          <p className="mt-3 text-slate-400">{pub.authors}</p>
          <p className="mt-1 text-sm text-slate-500">{pub.venue}</p>
          <p className="mt-4 inline-flex items-center gap-1 font-mono text-sm text-slate-400 group-hover:text-accent">
            doi:{pub.doi} <Arrow />
          </p>
        </a>

        <ul className="space-y-4 lg:col-span-2">
          {profile.education.map((e) => (
            <li key={e.school} className="card p-5">
              <p className="font-mono text-xs text-slate-500">
                {e.period.split(/(Present)/).map((part, i) =>
                  part === "Present" ? (
                    <span key={i} className="font-semibold text-accent">Present</span>
                  ) : (
                    part
                  ),
                )}
              </p>
              <h3 className="mt-1 font-semibold text-white">{e.school}</h3>
              <p className="text-sm text-slate-400">
                {e.degree}
                {e.detail ? <span className="text-accent"> · {e.detail}</span> : null}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
