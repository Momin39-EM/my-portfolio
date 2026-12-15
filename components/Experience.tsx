import { profile } from "@/lib/profile";
import Section from "./Section";
import { Arrow } from "./Icons";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function fmt(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

// Inclusive month count, e.g. Oct–Nov = 2 mos.
function duration(start: string, end: string | null) {
  const [sy, sm] = start.split("-").map(Number);
  const now = new Date();
  const [ey, em] = end ? end.split("-").map(Number) : [now.getFullYear(), now.getMonth() + 1];
  const total = (ey - sy) * 12 + (em - sm) + 1;
  const y = Math.floor(total / 12);
  const m = total % 12;
  return [y && `${y} yr${y > 1 ? "s" : ""}`, m && `${m} mo${m > 1 ? "s" : ""}`].filter(Boolean).join(" ");
}

// Renders **bold** markers from profile.json as emphasized text.
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") ? (
          <strong key={i} className="font-semibold text-white">
            {part.slice(2, -2)}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}

export default function Experience() {
  return (
    <Section id="experience" eyebrow="01 · Experience" title="Where I've worked">
      <ol className="space-y-6">
        {profile.experience.map((job) => {
          const current = job.end === null;
          return (
            <li key={job.role + job.start} className="grid gap-4 md:grid-cols-[180px_1fr] md:gap-8">
              {/* Date rail */}
              <div className="md:pt-6 md:text-right">
                <p className="font-mono text-sm text-slate-300">
                  {fmt(job.start)} – {job.end ? fmt(job.end) : <span className="font-semibold text-accent">Present</span>}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {duration(job.start, job.end)} · {job.type}
                </p>
              </div>

              <article
                className={`card relative overflow-hidden p-6 sm:p-7 ${current ? "border-accent/30" : ""}`}
              >
                {current && (
                  <span className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-brand-from to-brand-to" />
                )}

                <header className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-white/10 bg-ink-800 font-semibold text-accent">
                    {job.logo}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-white">{job.role}</h3>
                      {current && (
                        <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-slate-300">{job.company}</p>
                    <p className="text-sm text-slate-500">
                      {job.location}
                      {"note" in job && job.note ? ` · ${job.note}` : ""}
                    </p>
                  </div>
                </header>

                <ul className="mt-5 space-y-2.5 text-slate-400">
                  {job.highlights.map((h) => (
                    <li key={h} className="flex gap-3">
                      <svg viewBox="0 0 20 20" className="mt-1 h-4 w-4 shrink-0 text-accent" fill="currentColor" aria-hidden>
                        <path d="M7.6 14.6 3.5 10.5l1.4-1.4 2.7 2.7 7.5-7.5 1.4 1.4z" />
                      </svg>
                      <span className="leading-relaxed">
                        <Rich text={h} />
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-white/5 pt-4">
                  {job.stack.map((t) => (
                    <span key={t} className="rounded-md bg-accent/10 px-2.5 py-1 font-mono text-xs text-accent">
                      {t}
                    </span>
                  ))}
                </div>
                {"product" in job && job.product && (
                  <a
                    href={job.product.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${job.product.name} (opens in a new tab)`}
                    className="group/product mt-4 flex items-center gap-4 rounded-xl border border-accent/20 bg-accent/5 px-4 py-3.5 transition hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent/10"
                  >
                    <span className="min-w-0 flex-1 truncate font-medium text-white">{job.product.name}</span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs text-slate-400 transition group-hover/product:text-accent">
                      <span className="hidden sm:inline">{new URL(job.product.url).hostname}</span>
                      <Arrow />
                    </span>
                  </a>
                )}
              </article>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
