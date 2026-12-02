import { profile } from "@/lib/profile";
import Section from "./Section";

export default function Experience() {
  return (
    <Section id="experience" eyebrow="01 · Experience" title="Where I've worked">
      <ol className="relative space-y-10 border-l border-white/10 pl-8">
        {profile.experience.map((job) => (
          <li key={job.role + job.period} className="relative">
            <span className="absolute -left-[37px] top-1.5 h-3 w-3 rounded-full border-2 border-accent bg-ink-950" />
            <div className="card p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold text-white">
                  {job.role} <span className="text-accent">@ {job.company}</span>
                </h3>
                <span className="font-mono text-sm text-slate-500">{job.period}</span>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {job.location}
                {"note" in job && job.note ? ` · ${job.note}` : ""}
              </p>
              <ul className="mt-4 space-y-2 text-slate-300">
                {job.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    <span className="leading-relaxed">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
