"use client";

import { useState } from "react";
import Image from "next/image";
import { profile } from "@/lib/profile";

/* Dark card with an original contour-map background, a framed portrait and a
   "NOW" badge for the current role. The photo is greyscale and turns to colour
   while a mouse is over the card, or on tap for touch screens. This uses pointer
   events rather than CSS :hover because Tailwind only applies hover styles on
   devices that report (hover: hover), which touch screens don't. */
export default function Portrait() {
  const now = profile.experience.find((j) => j.end === null);
  const [hovered, setHovered] = useState(false);
  const [tapped, setTapped] = useState(false);
  const colour = hovered || tapped;

  return (
    <div
      className="relative aspect-[7/8] cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-ink-900 shadow-2xl shadow-black/50 select-none"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onPointerUp={(e) => e.pointerType !== "mouse" && setTapped((t) => !t)}
    >
      <div className="absolute inset-0 bg-[url('/topo.svg')] bg-cover bg-center opacity-90" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,transparent_30%,var(--color-ink-900)_95%)]" />

      <div className="absolute left-1/2 top-[14%] aspect-[4/5] w-[58%] -translate-x-1/2 overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-slate-200 to-slate-400 shadow-xl shadow-black/60">
        <Image
          src="/portrait.png"
          alt={`Portrait of ${profile.name}`}
          fill
          priority
          draggable={false}
          sizes="(min-width: 1024px) 300px, 70vw"
          className={`origin-[50%_8%] scale-[1.22] object-cover object-top transition duration-500 ${colour ? "grayscale-0" : "grayscale"}`}
        />
      </div>

      {now && (
        <div className="absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-full border border-white/10 bg-ink-950/80 py-1.5 pl-1.5 pr-4 backdrop-blur">
          <span className="rounded-full bg-accent px-3 py-1 font-mono text-xs font-semibold text-ink-950">NOW</span>
          <span className="truncate text-xs text-slate-200 sm:text-sm">
            {now.role.replace(/Machine Learning( \(ML\))?/, "ML")} · {now.company}
          </span>
        </div>
      )}
    </div>
  );
}
