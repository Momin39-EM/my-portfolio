import { profile } from "@/lib/profile";
import Section from "./Section";

export default function Skills() {
  return (
    <Section id="skills" eyebrow="03 · Skills" title="My toolkit">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Groups with "hidden": true in profile.json are not shown (e.g. Frontend, for now). */}
        {profile.skills.filter((g) => !("hidden" in g && g.hidden)).map((g) => (
          <div key={g.group} className="card p-6">
            <h3 className="font-semibold text-white">{g.group}</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {g.items.map((s) => (
                <span key={s} className="rounded-full border border-white/10 px-3 py-1 text-sm text-slate-300">
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
