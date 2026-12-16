import Portrait from "./Portrait";
import { profile } from "@/lib/profile";
import { GitHub, LinkedIn, Kaggle, Mail } from "./Icons";

export default function Hero() {
  const socials = [
    { href: profile.links.github, label: "GitHub", Icon: GitHub },
    { href: profile.links.linkedin, label: "LinkedIn", Icon: LinkedIn },
    { href: profile.links.kaggle, label: "Kaggle", Icon: Kaggle },
    { href: `mailto:${profile.email}`, label: "Email", Icon: Mail },
  ];

  return (
    <section id="top" className="relative overflow-hidden pt-36 pb-20">
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-brand-to/15 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1fr_400px]">
        <div className="order-2 lg:order-1">
        <div className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/5 px-3 py-1 text-xs text-accent">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
          Open to AI, ML & backend engineering roles
        </div>

        <h1 className="mt-6 max-w-4xl text-4xl font-bold tracking-tight text-white sm:text-6xl">
          Hi, I&apos;m {profile.name.replace("Md. ", "")}.
          <br />
          <span className="text-gradient">{profile.tagline}</span>
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">{profile.summary}</p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a
            href="#projects"
            className="btn-brand px-5 py-3"
          >
            View my work
          </a>
          <a
            href="/resume.pdf"
            download="Md-Emnul-Momin-Resume.pdf"
            className="rounded-lg border border-white/15 px-5 py-3 font-medium text-white transition hover:border-white/30 hover:bg-white/5"
          >
            Download Resume
          </a>
          <div className="ml-1 flex gap-1">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="rounded-lg p-2.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>
        </div>

        <div className="order-1 mx-auto w-full max-w-sm lg:order-2 lg:max-w-none">
          <Portrait />
        </div>
      </div>
    </section>
  );
}
