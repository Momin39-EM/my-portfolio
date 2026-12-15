import { profile } from "@/lib/profile";
import Section from "./Section";
import { Arrow } from "./Icons";

export default function Projects() {
  return (
    <Section id="projects" eyebrow="02 · Projects" title="Things I've built">
      <div className="grid gap-6 md:grid-cols-2">
        {profile.projects.map((p) => {
          const featured = "featured" in p && p.featured;
          return (
            <article
              key={p.title}
              className={`card group flex flex-col p-6 ${featured ? "md:col-span-2 bg-gradient-to-br from-ink-800 to-ink-900" : ""}`}
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs uppercase tracking-wider text-accent">{p.kind}</span>
                <span className="font-mono text-xs text-slate-500">{p.period}</span>
              </div>
              <h3 className={`mt-3 font-semibold text-white ${featured ? "text-2xl" : "text-xl"}`}>{p.title}</h3>
              <p className="mt-3 flex-1 leading-relaxed text-slate-400">{p.description}</p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {p.tags.map((t) => (
                  <span key={t} className="rounded-md bg-white/5 px-2.5 py-1 font-mono text-xs text-slate-300">
                    {t}
                  </span>
                ))}
                <span className="ml-auto flex items-center gap-4">
                  {"live" in p && p.live && (
                    <a
                      href={p.live}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md bg-accent/15 px-2.5 py-1 text-sm font-medium text-accent transition hover:bg-accent/25"
                    >
                      Live <Arrow />
                    </a>
                  )}
                  {p.url && (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-slate-400 transition group-hover:text-accent"
                    >
                      Code <Arrow />
                    </a>
                  )}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
