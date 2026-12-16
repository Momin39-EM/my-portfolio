import { profile } from "@/lib/profile";

const links = [
  ["Experience", "#experience"],
  ["Projects", "#projects"],
  ["Skills", "#skills"],
  ["Research", "#research"],
  ["Leadership", "#leadership"],
  // ["Contact", "#contact"], // hidden with the Contact section
];

export default function Nav() {
  const initials = profile.name.replace("Md. ", "").split(" ").map((w) => w[0]).join("");
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-ink-950/75 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a href="#top" className="flex items-center gap-2 font-semibold text-white">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-from to-brand-to text-sm text-white">
            {initials}
          </span>
          <span className="hidden sm:inline">{profile.name}</span>
        </a>
        <ul className="hidden gap-8 text-sm text-slate-400 md:flex">
          {links.map(([label, href]) => (
            <li key={href}>
              <a href={href} className="transition hover:text-white">{label}</a>
            </li>
          ))}
        </ul>
        <a
          href={`mailto:${profile.email}`}
          className="rounded-lg border border-accent/40 px-4 py-2 text-sm font-medium text-accent transition hover:bg-accent/10"
        >
          Hire me
        </a>
      </nav>
    </header>
  );
}
