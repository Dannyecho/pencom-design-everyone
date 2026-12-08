"use client";

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowLeft, ArrowRight, Building2, ChevronDown, Clock, Compass, MapPin, MessageSquareWarning, Quote, Target, X } from "lucide-react";
import { Link, useLocation } from "@/lib/router";
import { cn } from "@/lib/utils";
import { icons, sectionAliases } from "@/views/about/primitives";
import Headline from "@/views/homemodern/Headline";
import { allExecs, arms, chapters, charter, commissioners, dg, dgOffices, mandate, mission, overview, secretary, values, vision, zonalOffices, type Exec } from "./data";

const ease = [0.22, 1, 0.36, 1] as const;
const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FFD84D]";
const sectionCls = "scroll-mt-[160px] px-4 py-16 sm:py-20";

function Rise({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─────────────────────────── 01 Overview ─────────────────────────── */

export function Overview() {
  return (
    <section id="overview" aria-labelledby="overview-title" className={sectionCls}>
      <div className="mx-auto max-w-7xl">
        <Headline
          id="overview-title"
          n="01"
          kicker="Who we are"
          title="One regulator for every pension in Nigeria"
          mark="every pension"
          intro={
            <>
              {overview[0]}
              <span className="mt-3 block">{overview[1]}</span>
            </>
          }
        />
        <h3 className="sr-only">What we do</h3>
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {mandate.map((m, i) => {
            const Icon = icons[m.icon];
            return (
              <li key={m.title}>
                <Rise delay={i * 0.06} className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white p-6 ring-1 ring-black/10 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(22,77,32,0.5)]">
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#117F21] transition duration-500 group-hover:bg-[#3D403D] group-hover:text-white">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-sm font-semibold text-gray-500 transition group-hover:text-[#8A6100]">0{i + 1}</span>
                  </div>
                  <h4 className="mt-5 text-lg font-bold leading-snug">{m.title}</h4>
                  <p className="mt-2 leading-relaxed text-gray-600">{m.body}</p>
                </Rise>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────────────── 02 Mission, vision, values ─────────────────────────── */

const servedPhotos = [
  { base: "/images/site/lagos-team", alt: "Office workers in Lagos", position: "62% 30%" },
  { base: "/images/site/elder-kufi", alt: "An older man in a gold cap", position: "50% 22%" },
  { base: "/images/site/lagos-meeting", alt: "A business owner with his staff", position: "30% 40%" },
  { base: "/images/site/abuja-trader", alt: "A market trader in Abuja", position: "50% 20%" },
  { base: "/images/site/family-portrait", alt: "A young family", position: "50% 25%" },
];

export function MissionValues() {
  return (
    <section id="mission" aria-labelledby="mission-title" className={cn(sectionCls, "bg-[#F6F8F3]")}>
      <div className="mx-auto max-w-7xl">
        <Headline id="mission-title" n="02" kicker="What drives us" title="The purpose behind every decision" mark="every decision" />
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Rise className="relative overflow-hidden rounded-[2rem] bg-[#3D403D] p-7 text-white shadow-[0_40px_80px_-40px_rgba(22,77,32,0.7)] sm:p-10 lg:col-span-7">
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#14892A] blur-3xl" />
            <Quote aria-hidden="true" className="absolute right-6 top-6 h-16 w-16 text-white/10" />
            <p className="relative flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F0C88A]">
              <Target className="h-4 w-4" aria-hidden="true" />
              Our mission
            </p>
            <p className="relative mt-6 text-2xl font-semibold leading-snug sm:text-[1.75rem]">{mission}</p>
          </Rise>
          <Rise delay={0.08} className="relative overflow-hidden rounded-[2rem] bg-[#FFF8E1] p-7 ring-1 ring-[#CA8D32]/20 sm:p-10 lg:col-span-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#8A6305]">
              <Compass className="h-4 w-4" aria-hidden="true" />
              Our vision
            </p>
            <p className="mt-6 text-xl font-semibold leading-snug text-[#164D20] sm:text-2xl">{vision}</p>
            {/* The people the vision is for. Free-licence photos (Pexels), replace before launch; credits in public/images/site/CREDITS.md. */}
            <figure className="mt-8">
              <ul className="flex -space-x-3">
                {servedPhotos.map((ph, i) => (
                  <li key={ph.base} className="group/ph relative" style={{ zIndex: servedPhotos.length - i }}>
                    <img
                      src={`${ph.base}-480.webp`}
                      alt={ph.alt}
                      width={64}
                      height={64}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: ph.position }}
                      className="h-14 w-14 rounded-full object-cover shadow-md ring-[3px] ring-[#FFF8E1] transition-transform duration-300 group-hover/ph:-translate-y-1.5 sm:h-16 sm:w-16"
                    />
                  </li>
                ))}
              </ul>
              <figcaption className="mt-3 text-sm text-[#5C4A1A]">Workers, retirees, employers, traders and their families</figcaption>
            </figure>
          </Rise>
        </div>

        <h3 id="values" className="mt-14 text-xs font-bold uppercase tracking-[0.22em] text-[#105D1D]">
          Our core values
        </h3>
        <ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {values.map((v, i) => {
            const Icon = icons[v.icon];
            return (
              <li key={v.title}>
                <Rise delay={i * 0.05} className="group h-full rounded-3xl bg-white p-5 ring-1 ring-black/10 transition duration-300 hover:-translate-y-1 hover:ring-[#14892A]/30 sm:p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF2CC] text-[#7A5200] transition group-hover:bg-[#CA8D32] group-hover:text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h4 className="mt-4 font-bold">{v.title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">{v.desc}</p>
                </Rise>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────────────── 03 History ─────────────────────────── */

/**
 * The history as a year timeline with tabs: one chapter at a time instead of eight stacked cards.
 * Each tab carries its chapter's id (#history-2004 …, and #signing via sectionAliases), so deep links still
 * scroll here, and the hash opens that chapter. Arrow keys, Home and End move between years.
 */
export function History() {
  const reduce = useReducedMotion();
  const { hash } = useLocation();
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = chapters.length;
  const c = chapters[active];

  const pick = (i: number, moveFocus = false) => {
    const next = (i + n) % n;
    setDir(next >= active ? 1 : -1);
    setActive(next);
    if (moveFocus) tabs.current[next]?.focus();
    // Keep the chosen year in view inside the scrolling rail on phones.
    tabs.current[next]?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest", inline: "center" });
  };

  // /about#history-2014 or #signing opens that chapter (the page scrolls to its tab).
  useEffect(() => {
    const raw = hash.replace(/^#/, "");
    const id = sectionAliases[raw] ?? raw;
    const i = chapters.findIndex((ch) => ch.id === id);
    if (i >= 0) setActive(i);
  }, [hash]);

  const onKey = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: n - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    pick(keys[e.key], true);
  };

  const inset = `${50 / n}%`;

  return (
    <section id="history" aria-labelledby="history-title" className={sectionCls}>
      <div className="mx-auto max-w-7xl">
        <Headline
          id="history-title"
          n="03"
          kicker="Our history"
          title="From unpaid pensions to ₦31.8 trillion in savings"
          mark="₦31.8 trillion"
          intro="How Nigeria moved from budget-funded pensions to the Contributory Pension Scheme, and what has changed since."
        />

        {/* Year rail: a drawn line that fills up to the chosen year */}
        <div className="relative mt-10 -mx-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div role="tablist" aria-label="Years in the history of the Commission" className="relative flex min-w-[44rem]">
            <span aria-hidden="true" className="absolute top-[21px] h-[3px] rounded-full bg-[#1C4226]/10" style={{ left: inset, right: inset }} />
            <motion.span
              aria-hidden="true"
              className="absolute top-[21px] h-[3px] origin-left rounded-full bg-gradient-to-r from-[#14892A] to-[#CA8D32]"
              style={{ left: inset, right: inset }}
              initial={false}
              animate={{ scaleX: active / (n - 1) }}
              transition={{ duration: reduce ? 0 : 0.6, ease }}
            />
            {chapters.map((ch, i) => {
              const on = i === active;
              const past = i < active;
              return (
                <button
                  key={ch.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  id={ch.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="history-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => pick(i)}
                  onKeyDown={onKey}
                  className={cn("group relative flex min-h-[4.5rem] flex-1 scroll-mt-[170px] flex-col items-center gap-2 rounded-2xl px-1 pt-2 text-center", focus)}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative z-10 flex h-[30px] w-[30px] items-center justify-center rounded-full ring-[3px] transition duration-300",
                      on ? "scale-110 bg-[#3D403D] ring-[#CA8D32]" : past ? "bg-white ring-[#14892A]" : "bg-white ring-[#1C4226]/15 group-hover:ring-[#14892A]/60",
                    )}
                  >
                    <span className={cn("h-2.5 w-2.5 rounded-full transition", on ? "bg-[#F0C88A]" : past ? "bg-[#14892A]" : "bg-[#1C4226]/20 group-hover:bg-[#14892A]/60")} />
                  </span>
                  <span className={cn("font-mono text-sm font-bold tracking-tight transition", on ? "text-[#105D1D]" : "text-gray-600 group-hover:text-[#105D1D]")}>{ch.rail}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div id="history-panel" role="tabpanel" aria-labelledby={c.id} className="mt-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={c.id}
              initial={{ opacity: 0, y: reduce ? 0 : dir * 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : dir * -12 }}
              transition={{ duration: 0.35, ease }}
              className="relative grid grid-cols-1 gap-6 overflow-hidden rounded-[2rem] bg-white p-6 ring-1 ring-black/10 sm:p-9 lg:grid-cols-12 lg:gap-10"
            >
              <span aria-hidden="true" className="pointer-events-none absolute -right-4 -top-10 select-none font-mono text-[9rem] font-bold leading-none text-[#117F21]/[0.05] sm:text-[12rem]">
                {c.year}
              </span>
              <div className="relative lg:col-span-4">
                <p className="font-mono text-5xl font-bold tracking-tight text-[#8A6100] sm:text-6xl">{c.year}</p>
                <p className="mt-1 text-sm font-semibold text-gray-500">{c.period}</p>
                {c.figure && (
                  <p className="mt-5 inline-flex flex-col rounded-2xl bg-[#E8F5E9] px-4 py-3">
                    <span className="font-mono text-2xl font-bold text-[#105D1D]">{c.figure.value}</span>
                    <span className="text-xs text-[#105D1D]/80">{c.figure.label}</span>
                  </p>
                )}
              </div>
              <div className="relative lg:col-span-8">
                <h3 className="text-xl font-bold leading-snug sm:text-2xl">{c.title}</h3>
                <p className="mt-3 leading-relaxed text-gray-700">{c.body}</p>
                {c.points && (
                  <ul className="mt-4 space-y-2">
                    {c.points.map((p) => (
                      <li key={p} className="flex gap-3 text-gray-700">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#14892A]" />
                        {p}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.article>
          </AnimatePresence>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => pick(active - 1)}
            disabled={active === 0}
            className={cn("group inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 font-semibold text-[#105D1D] ring-1 ring-black/10 transition hover:bg-[#E8F5E9] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white", focus)}
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
            <span>
              Earlier<span className="hidden sm:inline">: {chapters[Math.max(active - 1, 0)].rail}</span>
            </span>
          </button>
          <p className="text-sm font-semibold text-gray-500" aria-live="polite">
            {active + 1} / {n}
          </p>
          <button
            type="button"
            onClick={() => pick(active + 1)}
            disabled={active === n - 1}
            className={cn("group inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#3D403D] px-4 font-semibold text-white transition hover:bg-[#14892A] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#3D403D]", focus)}
          >
            <span>
              Later<span className="hidden sm:inline">: {chapters[Math.min(active + 1, n - 1)].rail}</span>
            </span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── 04 Structure ─────────────────────────── */

const byId = (id: string) => allExecs.find((e) => e.id === id)!;

function Person({ exec, onSelect, size = "md", dark = false }: { exec: Exec; onSelect: (id: string) => void; size?: "md" | "lg"; dark?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(exec.id)}
      className={cn("group flex w-full items-center gap-3 rounded-2xl p-2 text-left transition", dark ? "hover:bg-white/10" : "hover:bg-[#F1F5EF]", focus)}
    >
      <img src={exec.image} alt="" className={cn("shrink-0 rounded-xl object-cover object-top ring-2", size === "lg" ? "h-16 w-16" : "h-12 w-12", dark ? "ring-white/30" : "ring-white")} loading="lazy" />
      <span className="min-w-0">
        <span className={cn("block text-xs font-bold uppercase tracking-[0.12em]", dark ? "text-[#F0C88A]" : "text-[#117F21]")}>{exec.title.replace("Commissioner, ", "")}</span>
        <span className={cn("block font-bold leading-snug group-hover:underline", dark ? "text-white" : "text-[#1C4226]")}>{exec.name}</span>
      </span>
    </button>
  );
}

export function Structure({ onSelect }: { onSelect: (id: string) => void }) {
  const [openArm, setOpenArm] = useState<string | null>(null);
  return (
    <section id="structure" aria-labelledby="structure-title" className={cn(sectionCls, "bg-[#F6F8F3]")}>
      <div className="mx-auto max-w-7xl">
        <Headline
          id="structure-title"
          n="04"
          kicker="Structure"
          title="How the Commission is organised"
          mark="organised"
          intro="A Board oversees the Commission. The Director General leads it with four Commissioners, each responsible for a group of departments. Select a name to read their profile."
        />

        <div className="mt-10 flex flex-col items-center">
          <Rise className="rounded-full bg-white px-5 py-2 text-sm font-bold uppercase tracking-[0.16em] text-[#105D1D] ring-1 ring-black/10">Board of the Commission</Rise>
          <span aria-hidden="true" className="h-6 w-[2px] bg-[#1C4226]/15" />
          <Rise className="w-full max-w-md rounded-[1.75rem] bg-[#3D403D] p-3 text-white shadow-[0_30px_60px_-30px_rgba(22,77,32,0.7)]">
            <Person exec={dg} onSelect={onSelect} size="lg" dark />
            <ul className="mt-2 flex flex-wrap gap-1.5 px-2 pb-1">
              {dgOffices.map((o) => (
                <li key={o.name} className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/85">
                  {o.name}
                </li>
              ))}
            </ul>
          </Rise>
          <span aria-hidden="true" className="h-6 w-[2px] bg-[#1C4226]/15" />
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {arms.map((arm, i) => {
            const exec = byId(arm.execId);
            const open = openArm === arm.execId;
            return (
              <li key={arm.execId}>
                <Rise delay={i * 0.06} className="flex h-full flex-col rounded-3xl bg-white p-3 ring-1 ring-black/10">
                  <Person exec={exec} onSelect={onSelect} />
                  <div className="mt-2 border-t border-gray-100 px-2 pt-3">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-gray-500">{arm.departments.length} departments</p>
                    <ul className="mt-2 space-y-1.5">
                      {arm.departments.map((d) => (
                        <li key={d.name} className="flex items-start gap-2 text-sm font-semibold text-[#1C4226]">
                          <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#117F21]" aria-hidden="true" />
                          <span>
                            {d.name}
                            {open && d.units && (
                              <span className="mt-1 block text-xs font-normal leading-relaxed text-gray-600">{d.units.join(" · ")}</span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {arm.departments.some((d) => d.units) && (
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenArm(open ? null : arm.execId)}
                        className={cn("mt-3 inline-flex items-center gap-1 rounded text-sm font-semibold text-[#117F21] hover:underline", focus)}
                      >
                        {open ? "Hide units" : "Show units"}
                        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </Rise>
              </li>
            );
          })}
        </ul>
        <p className="mt-5 text-sm text-gray-500">Based on the organisational chart in the Commission’s Annual Report. Departments are being confirmed with Human Resources.</p>
      </div>
    </section>
  );
}

/* ─────────────────────────── 05 Leadership ─────────────────────────── */

export function Leadership({ onSelect }: { onSelect: (id: string) => void }) {
  const team = [...commissioners, secretary];
  return (
    <section id="executive" aria-labelledby="executive-title" className={sectionCls}>
      <div className="mx-auto max-w-7xl">
        <Headline id="executive-title" n="05" kicker="Leadership" title="The people who lead the Commission" mark="lead the Commission" intro="The Director General leads the Commission with four Commissioners and the Commission Secretary." />
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Rise className="lg:col-span-5">
            <button
              type="button"
              onClick={() => onSelect(dg.id)}
              className={cn("group relative block h-full min-h-[26rem] w-full overflow-hidden rounded-[2rem] bg-[#1C4226] text-left shadow-[0_40px_80px_-40px_rgba(22,77,32,0.7)]", focus)}
            >
              <img src={dg.image} alt="" className="absolute inset-0 h-full w-full object-cover object-top transition duration-700 group-hover:scale-105" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#12331C]/90 via-[#12331C]/20 to-transparent" />
              <span className="absolute inset-x-5 bottom-5 text-white">
                <span className="inline-flex rounded-full bg-[#FFD84D] px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#12331C]">{dg.title}</span>
                <span className="mt-3 block text-2xl font-bold sm:text-3xl">{dg.name}</span>
                <span className="mt-2 block max-w-md text-white/80">{dg.bio}</span>
                <span className="mt-4 inline-flex items-center gap-1.5 font-semibold text-[#F0C88A]">
                  View profile
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </span>
            </button>
          </Rise>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {team.map((e, i) => (
              <li key={e.id} className={cn(i === team.length - 1 && "sm:col-span-2")}>
                <Rise delay={i * 0.05} className="h-full">
                  <button
                    type="button"
                    onClick={() => onSelect(e.id)}
                    className={cn("group flex h-full w-full items-center gap-4 rounded-3xl bg-white p-4 text-left ring-1 ring-black/10 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-30px_rgba(22,77,32,0.5)]", focus)}
                  >
                    <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#E8F5E9]">
                      <img src={e.image} alt="" loading="lazy" className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-110" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold uppercase tracking-[0.12em] text-[#117F21]">{e.title}</span>
                      <span className="mt-1 block font-bold leading-snug text-[#1C4226]">{e.name}</span>
                      <span className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-gray-500 group-hover:text-[#117F21]">
                        View profile
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </span>
                  </button>
                </Rise>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── Profile dialog ─────────────────────────── */

export function ProfileDialog({ id, onClose }: { id: string | null; onClose: () => void }) {
  const reduce = useReducedMotion();
  const exec = id ? allExecs.find((e) => e.id === id) ?? null : null;
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!exec) return;
    opener.current = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeBtn.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      opener.current?.focus?.();
    };
  }, [exec, onClose]);

  return (
    <AnimatePresence>
      {exec && (
        <motion.div key="profile" className="fixed inset-0 z-[120] flex items-end justify-center p-3 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" tabIndex={-1} aria-label="Close" onClick={onClose} className="absolute inset-0 cursor-default bg-[#12331C]/60 backdrop-blur-sm" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-name"
            initial={{ y: reduce ? 0 : 40, scale: reduce ? 1 : 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: reduce ? 0 : 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className="relative grid w-full max-w-3xl overflow-hidden rounded-[2rem] bg-white shadow-2xl sm:grid-cols-5"
          >
            <div className="relative h-64 bg-[#1C4226] sm:col-span-2 sm:h-auto">
              <img src={exec.image} alt={`Portrait of ${exec.name}`} className="h-full w-full object-cover object-top" />
            </div>
            <div className="p-6 sm:col-span-3 sm:p-8">
              <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close profile" className={cn("absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#1C4226] shadow transition hover:rotate-90", focus)}>
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#117F21]">{exec.title}</p>
              <h2 id="profile-name" className="mt-2 text-2xl font-bold leading-tight text-[#1C4226]">
                {exec.name}
              </h2>
              <p className="mt-4 leading-relaxed text-gray-700">{exec.bio}</p>
              <p className="mt-6 text-sm text-gray-500">National Pension Commission · Federal Republic of Nigeria</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─────────────────────────── 06 Service Charter + visit us ─────────────────────────── */

export function Charter() {
  return (
    <section id="charter" aria-labelledby="charter-title" className={cn(sectionCls, "pb-24")}>
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#3D403D] p-6 text-white shadow-[0_40px_80px_-40px_rgba(22,77,32,0.7)] sm:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#14892A] blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-[#CA8D32]/30 blur-3xl" />
        <div className="relative">
          <Headline
            id="charter-title"
            n="06"
            kicker="Service Charter"
            title="The standards you can expect from us"
            mark="expect from us"
            intro="We are committed to efficient, transparent and courteous service. If we fall short, tell us."
            dark
            action={
              <div className="flex flex-wrap gap-3">
                <Link to="/about/service-charter" className={cn("group inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#F0C88A] px-5 font-semibold text-[#1A1206] transition hover:bg-white", focus)}>
                  Read the full charter
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
                <Link to="/connect" className={cn("inline-flex min-h-11 items-center gap-2 rounded-xl px-5 font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/10", focus)}>
                  <MessageSquareWarning className="h-4 w-4" aria-hidden="true" />
                  Tell us
                </Link>
              </div>
            }
          />
          <ul className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {charter.map((c, i) => (
              <li key={c.label}>
                <Rise delay={i * 0.05} className="h-full rounded-3xl bg-white/10 p-5 ring-1 ring-white/15 transition hover:bg-white/15">
                  <Clock className="h-5 w-5 text-[#F0C88A]" aria-hidden="true" />
                  <p className="mt-3">
                    <span className="font-mono text-3xl font-bold sm:text-4xl">{c.value}</span> <span className="text-sm text-white/90">{c.unit}</span>
                  </p>
                  <p className="mt-1 text-sm text-white/85">{c.label}</p>
                </Rise>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-8 grid max-w-7xl grid-cols-1 items-center gap-5 rounded-3xl bg-white p-6 ring-1 ring-black/10 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
            <MapPin className="h-6 w-6 text-[#117F21]" aria-hidden="true" />
            Visit us in Abuja or at a zonal office
          </h2>
          <p className="mt-2 text-gray-600">Head office: 174 Adetokunbo Ademola Crescent, Wuse II, Abuja.</p>
        </div>
        <ul className="flex flex-wrap gap-2 lg:col-span-5">
          {zonalOffices.map((z) => (
            <li key={z} className="rounded-full bg-[#F6F8F3] px-3.5 py-1.5 text-sm font-semibold text-[#105D1D] ring-1 ring-black/5">
              {z}
            </li>
          ))}
        </ul>
        <div className="lg:col-span-2 lg:text-right">
          <Link to="/connect#zonal-offices" className={cn("group inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#3D403D] px-4 font-semibold text-white transition hover:bg-[#14892A]", focus)}>
            Find an office
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
