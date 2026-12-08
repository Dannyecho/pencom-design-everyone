"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Megaphone } from "lucide-react";
import { Link } from "@/lib/router";
import { OPEN_UPDATES, siteNotices } from "@/lib/alerts";
import { cn } from "@/lib/utils";
import { Drawer, focus } from "@/views/theme/ui";
import { LevelChip } from "./UpdatesTicker";

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/**
 * Side drawer listing every site notice. Opens only when asked ("All updates" in the strip, or the homepage card
 * via `openUpdates()`); nothing pops up by itself. Lives in the Layout, outside the fixed header's stacking context.
 */
export default function UpdatesDrawer() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_UPDATES, onOpen);
    return () => window.removeEventListener(OPEN_UPDATES, onOpen);
  }, []);

  return (
    <Drawer open={open} onClose={() => setOpen(false)} labelledBy="updates-drawer-title">
      <div className="relative overflow-hidden bg-[#3D403D] px-6 pb-8 pt-8 text-white sm:px-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#F0C88A]/20 blur-3xl" />
        <p className="relative inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ring-1 ring-white/20">
          <Megaphone className="h-4 w-4" aria-hidden="true" /> Latest updates
        </p>
        <h2 id="updates-drawer-title" className="relative mt-4 pr-12 text-2xl font-bold leading-tight sm:text-3xl">
          All updates
        </h2>
        <p className="relative mt-2 text-white/85">Alerts and deadlines first, then news. Each one links to the full details.</p>
      </div>
      <ul className="divide-y divide-gray-100 px-3 py-3 sm:px-4">
        {siteNotices.map((n) => (
          <li key={n.id}>
            <Link
              to={n.href}
              onClick={() => setOpen(false)}
              className={cn("group flex items-start gap-3 rounded-2xl p-4 transition hover:bg-[#F2F7F1]", focus)}
            >
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <LevelChip level={n.level} label={n.label} />
                  {n.date && <span className="text-sm text-gray-600">{fmt(n.date)}</span>}
                </span>
                <span className="mt-2 block font-semibold leading-snug text-[#1C4226] group-hover:text-[#105D1D]">{n.text}</span>
                {n.detail && <span className="mt-1 block text-sm leading-relaxed text-gray-700">{n.detail}</span>}
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#117F21] underline decoration-[#117F21]/30 underline-offset-4 group-hover:decoration-[#117F21]">
                  {n.linkLabel}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Drawer>
  );
}
