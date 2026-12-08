"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import {
  ArrowLeft, ArrowLeftRight, ArrowRight, Award, BadgeCheck, Briefcase, Building2, Check, CircleHelp, ClipboardCheck, Clock,
  ExternalLink, FileText, Landmark, ListChecks, MapPin, MessageSquareWarning, RotateCcw, Scale, Store, UserPlus, UserRoundCheck,
  Users, X, type LucideIcon,
} from "lucide-react";
import { Link } from "@/lib/router";
import { cn } from "@/lib/utils";
import Headline from "@/views/homemodern/Headline";
import { ease, focus, sectionCls } from "@/views/theme/ui";
import { groups, journeys, journeysFor, portals, type Group, type GroupId, type Journey } from "./data";

/**
 * 01 Step-by-step services, grouped by stakeholder (E6). Tabs for the five groups (`?for=`), a band with the
 * group's photo and related links, then the group's journeys as a guided stepper: who it's for → quick check →
 * what you need → steps with progress → where to go. The operators tab links to rules and the directory only.
 */

export const icons: Record<string, LucideIcon> = {
  "user-plus": UserPlus,
  transfer: ArrowLeftRight,
  retiree: UserRoundCheck,
  certificate: Award,
  store: Store,
  complaint: MessageSquareWarning,
  briefcase: Briefcase,
  building: Building2,
  landmark: Landmark,
};

const kindIcons: Record<Group["links"][number]["kind"], LucideIcon> = {
  checklist: ClipboardCheck,
  law: Scale,
  faq: CircleHelp,
  directory: Users,
  circular: FileText,
};

/* ─────────────────────────── Section ─────────────────────────── */

export function Journeys({
  group,
  active,
  onGroup,
  onChoose,
  onHandoff,
}: {
  group: GroupId;
  active: string;
  onGroup: (g: GroupId) => void;
  onChoose: (a: string) => void;
  onHandoff: (key: string) => void;
}) {
  const g = groups.find((x) => x.id === group) ?? groups[0];
  const list = journeysFor(g.id);
  const j = list.find((x) => x.anchor === active) ?? list[0];
  return (
    <section id="journeys" aria-labelledby="journeys-title" className={sectionCls}>
      {/* Old links: /services#pcc, #ppp, #rsa-transfer … */}
      {journeys.map((x) => (
        <span key={x.anchor} id={x.anchor} className="block scroll-mt-[160px]" aria-hidden="true" />
      ))}
      <div className="mx-auto max-w-7xl">
        <Headline
          id="journeys-title"
          n="01"
          kicker="Step-by-step services"
          title="Choose a service and we’ll guide you through it"
          mark="guide you through it"
          intro="Start with who you are. Each guide then takes you through one stage at a time: who it’s for, a quick check, what to bring, the steps, and where to go."
        />
        <GroupTabs value={g.id} onChange={onGroup} />
        <div id="grp-panel" role="tabpanel" aria-labelledby={`grp-tab-${g.id}`} className="mt-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={g.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }}>
              <GroupBand g={g} />
              {j ? (
                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <Rail list={list} active={j.anchor} onChoose={onChoose} label={g.label} />
                  <div className="lg:col-span-8 xl:col-span-9">
                    <AnimatePresence mode="wait" initial={false}>
                      <Stepper key={j.anchor} j={j} onHandoff={onHandoff} />
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                <OperatorLinks g={g} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── Group tabs ─────────────────────────── */

function GroupTabs({ value, onChange }: { value: GroupId; onChange: (g: GroupId) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = groups.length;
    const to = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % n : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    onChange(groups[to].id);
    refs.current[to]?.focus();
  };
  return (
    <LayoutGroup id="grp-tabs">
      <div role="tablist" aria-label="Who are you?" className="mt-10 grid grid-cols-2 gap-2 rounded-[1.75rem] bg-white p-2 ring-1 ring-black/10 sm:grid-cols-3 lg:grid-cols-5">
        {groups.map((x, i) => {
          const I = icons[x.icon] ?? Users;
          const on = x.id === value;
          return (
            <button
              key={x.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`grp-tab-${x.id}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="grp-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => onChange(x.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "relative isolate flex min-h-14 items-center gap-3 rounded-2xl px-3 py-2 text-left text-sm font-semibold transition-colors",
                i === groups.length - 1 && "col-span-2 sm:col-span-1",
                on ? "text-white" : "text-gray-800 hover:bg-[#F1F5EF]",
                focus,
              )}
            >
              {on && <motion.span layoutId="grp-tab-pill" className="absolute inset-0 -z-10 rounded-2xl bg-[#3D403D] shadow-[0_14px_30px_-14px_rgba(16,93,29,0.9)]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors", on ? "bg-white/10 text-[#F0C88A]" : "bg-[#E8F5E9] text-[#117F21]")}>
                <I className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="leading-snug">{x.label}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

/* ─────────────────────────── Group band ─────────────────────────── */

function Photo({ g, className }: { g: Group; className?: string }) {
  const sizes = g.photo.sizes ?? [480, 960];
  return (
    <img
      src={`${g.photo.base}-${sizes[sizes.length - 1]}.webp`}
      srcSet={sizes.map((w) => `${g.photo.base}-${w}.webp ${w}w`).join(", ")}
      sizes="(min-width: 1024px) 30vw, (min-width: 768px) 40vw, 56px"
      alt={g.photo.alt}
      loading="lazy"
      decoding="async"
      style={g.photo.position ? { objectPosition: g.photo.position } : undefined}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}

function GroupBand({ g }: { g: Group }) {
  const reduce = useReducedMotion();
  const people = g.id !== "operators";
  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-[2rem] bg-[#F6F8F3] ring-1 ring-black/10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="relative hidden min-h-56 overflow-hidden md:block">
        <motion.div initial={{ scale: reduce ? 1 : 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.2, ease }} className="absolute inset-0">
          <Photo g={g} />
        </motion.div>
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">Sample photo, to be replaced</span>
      </div>
      <div className="p-6 sm:p-8">
        <div className="flex items-center gap-3">
          {/* Phones: the group's photo as a small portrait beside the tag (the wide photo is hidden to save scrolling). */}
          <span className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl ring-2 ring-white shadow-md md:hidden">
            <Photo g={g} />
          </span>
          <p className="inline-flex rounded-full bg-[#FFF2CC] px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#7A5200]">{`For ${g.short.toLowerCase()}`}</p>
        </div>
        <h3 className="mt-3 text-2xl font-bold leading-tight sm:text-[1.75rem]">{g.label}</h3>
        <p className="mt-2 max-w-2xl leading-relaxed text-gray-700">{g.intro}</p>
        {people && (
          <>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-gray-600">Also useful</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {g.links.map((l) => {
                const I = kindIcons[l.kind];
                return (
                  <li key={l.to}>
                    <Link to={l.to} className={cn("group inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-3.5 text-sm font-semibold text-[#1C4226] ring-1 ring-black/10 transition hover:-translate-y-0.5 hover:ring-[#14892A]/40", focus)}>
                      <I className="h-4 w-4 text-[#117F21]" aria-hidden="true" />
                      {l.label}
                      <ArrowRight className="h-3.5 w-3.5 text-gray-500 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────── Journey rail ─────────────────────────── */

function Rail({ list, active, onChoose, label }: { list: Journey[]; active: string; onChoose: (a: string) => void; label: string }) {
  return (
    <LayoutGroup id="svc-rail">
      <nav aria-label={`Services for ${label.toLowerCase()}`} className="lg:col-span-4 xl:col-span-3">
        <p className="mb-3 hidden px-1 text-xs font-bold uppercase tracking-[0.16em] text-gray-600 lg:block">Choose a service</p>
        <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:sticky lg:top-[calc(var(--hdr-h)+var(--strip-h)+80px)] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
          {list.map((x) => {
            const I = icons[x.icon] ?? UserPlus;
            const on = x.anchor === active;
            return (
              <li key={x.anchor} className="shrink-0">
                <button
                  type="button"
                  aria-current={on ? "true" : undefined}
                  onClick={() => onChoose(x.anchor)}
                  className={cn("relative isolate flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 text-left text-sm font-semibold transition-colors", on ? "text-white" : "bg-white text-gray-800 ring-1 ring-black/10 hover:bg-[#F1F5EF] lg:bg-transparent lg:ring-0", focus)}
                >
                  {on && <motion.span layoutId="svc-rail-pill" className="absolute inset-0 -z-10 rounded-2xl bg-[#105D1D] shadow-[0_14px_30px_-14px_rgba(16,93,29,0.9)]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", on ? "bg-white/10 text-[#F0C88A]" : "bg-[#E8F5E9] text-[#117F21]")}>
                    <I className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="whitespace-nowrap lg:whitespace-normal">{x.short}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </LayoutGroup>
  );
}

/* ─────────────────────────── Operators ─────────────────────────── */

function OperatorLinks({ g }: { g: Group }) {
  return (
    <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {g.links.map((l, i) => {
        const I = kindIcons[l.kind];
        return (
          <motion.li key={l.to} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.1 + i * 0.05, ease }}>
            <Link to={l.to} className={cn("group flex h-full min-h-24 items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-black/10 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(22,77,32,0.55)] hover:ring-[#14892A]/30", focus)}>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#117F21] transition duration-500 group-hover:bg-[#3D403D] group-hover:text-[#F0C88A]">
                <I className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 font-bold leading-snug">{l.label}</span>
              <ArrowRight className="h-5 w-5 shrink-0 text-gray-500 transition-transform group-hover:translate-x-1 group-hover:text-[#117F21]" aria-hidden="true" />
            </Link>
          </motion.li>
        );
      })}
    </ul>
  );
}

/* ─────────────────────────── Guided stepper ─────────────────────────── */

function Eligibility({ j }: { j: Journey }) {
  const [ans, setAns] = useState<(boolean | null)[]>(j.eligibility!.questions.map(() => null));
  const done = ans.every((a) => a !== null);
  const ok = done && ans.every(Boolean);
  return (
    <div className="rounded-3xl bg-[#F6F8F3] p-5 ring-1 ring-black/10">
      <p className="flex items-center gap-2 font-bold">
        <CircleHelp className="h-5 w-5 text-[#117F21]" aria-hidden="true" />
        {j.eligibility!.intro}
      </p>
      <ol className="mt-4 space-y-2.5">
        {j.eligibility!.questions.map((q, i) => (
          <li key={q}>
            <fieldset className="flex flex-col gap-2 rounded-2xl bg-white p-3.5 ring-1 ring-black/10 sm:flex-row sm:items-center">
              <legend className="sr-only">{q}</legend>
              <span aria-hidden="true" className="flex-1 text-sm font-medium text-gray-800">
                {q}
              </span>
              <div className="flex gap-2">
                {[true, false].map((v) => (
                  <label
                    key={String(v)}
                    className={cn(
                      "flex min-h-11 min-w-16 cursor-pointer items-center justify-center rounded-xl px-3 text-sm font-semibold ring-1 transition has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-[#FFD84D]",
                      ans[i] === v ? (v ? "bg-[#14892A] text-white ring-[#14892A]" : "bg-[#B52026] text-white ring-[#B52026]") : "text-gray-700 ring-black/10 hover:ring-black/30",
                    )}
                  >
                    <input type="radio" name={`${j.anchor}-q${i}`} className="sr-only" checked={ans[i] === v} onChange={() => setAns((a) => a.map((x, k) => (k === i ? v : x)))} />
                    {v ? "Yes" : "No"}
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {done && (
            <motion.p key={String(ok)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={cn("mt-4 flex gap-3 rounded-2xl p-4 text-sm font-medium", ok ? "bg-[#14892A] text-white" : "bg-[#FDE8E8] text-[#5C1013]")}>
              {ok ? <BadgeCheck className="h-5 w-5 shrink-0" aria-hidden="true" /> : <X className="h-5 w-5 shrink-0" aria-hidden="true" />}
              {ok ? j.eligibility!.yes : j.eligibility!.no}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

type Stage = "who" | "check" | "need" | "steps" | "go";
const stageLabel: Record<Stage, string> = { who: "Who it’s for", check: "Quick check", need: "What you need", steps: "Steps", go: "Where to go" };

function Stepper({ j, onHandoff }: { j: Journey; onHandoff: (key: string) => void }) {
  const reduce = useReducedMotion();
  const Icon = icons[j.icon] ?? UserPlus;
  const portal = portals.find((p) => p.key === j.portal);
  const stages: Stage[] = ["who", ...(j.eligibility ? (["check"] as Stage[]) : []), "need", "steps", "go"];
  const [at, setAt] = useState(0);
  const [all, setAll] = useState(false);
  const [done, setDone] = useState<number[]>([]);
  const headRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Move focus to the new stage's heading after Next/Back (not on first render).
  useEffect(() => {
    const h = headRef.current;
    if (!moved.current || !h) return;
    h.focus({ preventScroll: true });
    // Bring the stage into view on phones, where Next sits far below the heading.
    const r = h.getBoundingClientRect();
    if (r.top < 0 || r.top > window.innerHeight * 0.6) h.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    // Only after Next/Back, not when reduced motion changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);

  const go = (i: number) => {
    moved.current = true;
    setAt(Math.max(0, Math.min(stages.length - 1, i)));
  };

  const body = (s: Stage) => {
    switch (s) {
      case "who":
        return (
          <div className="space-y-4">
            <p className="flex gap-3 text-lg leading-relaxed text-gray-800">
              <Users className="mt-1 h-5 w-5 shrink-0 text-[#117F21]" aria-hidden="true" />
              {j.forWho}
            </p>
            <p className="text-sm text-gray-600">{j.intro}</p>
          </div>
        );
      case "check":
        return <Eligibility key={j.anchor} j={j} />;
      case "need":
        return (
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {j.needs.map((n) => (
              <li key={n} className="flex items-start gap-3 rounded-2xl bg-[#F6F8F3] p-3.5 text-gray-800 ring-1 ring-black/10">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E8F5E9] text-[#117F21]">
                  <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                </span>
                {n}
              </li>
            ))}
          </ul>
        );
      case "steps": {
        const pct = Math.round((done.length / j.steps.length) * 100);
        return (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-gray-600">Tick each step as you go.</p>
              <p aria-live="polite" className="text-sm font-semibold text-[#105D1D]">
                {`${done.length} of ${j.steps.length} steps done`}
              </p>
            </div>
            <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-[#E8F5E9]">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-[#14892A] to-[#CA8D32]" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.4, ease }} />
            </div>
            <ol className="relative mt-5 space-y-5 pl-14">
              <span aria-hidden="true" className="absolute bottom-3 left-[21px] top-3 w-[3px] rounded-full bg-[#E8F5E9]" />
              {j.steps.map((s, i) => {
                const ok = done.includes(i);
                return (
                  <motion.li key={s.title} initial={{ opacity: 0, y: reduce ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.06, ease }} className="relative">
                    <button
                      type="button"
                      aria-pressed={ok}
                      aria-label={`Step ${i + 1} done`}
                      onClick={() => setDone((d) => (ok ? d.filter((x) => x !== i) : [...d, i]))}
                      className={cn(
                        "absolute -left-14 flex h-11 w-11 items-center justify-center rounded-full font-mono font-bold ring-[3px] transition",
                        ok ? "bg-[#14892A] text-white ring-[#14892A]" : "bg-white text-[#117F21] ring-[#14892A] hover:bg-[#E8F5E9]",
                        focus,
                      )}
                    >
                      {ok ? <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" /> : i + 1}
                    </button>
                    <p className={cn("pt-2 font-bold", ok && "text-gray-600 line-through decoration-[#14892A]/60")}>{s.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-gray-600">{s.body}</p>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        );
      }
      case "go":
        return (
          <div className="rounded-3xl bg-[#FFF8E1] p-5 ring-1 ring-[#CA8D32]/25 sm:p-6">
            <p className="flex items-center gap-2 text-sm text-gray-700">
              <MapPin className="h-4 w-4 text-[#8A6100]" aria-hidden="true" />
              {j.where}
            </p>
            {portal ? (
              <>
                <p className="mt-3 font-semibold">{portal.full}</p>
                <p className="text-sm text-gray-700">{portal.use}</p>
                <button type="button" onClick={() => onHandoff(portal.key)} className={cn("mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#3D403D] px-4 text-sm font-semibold text-white transition hover:bg-[#14892A]", focus)}>
                  Go to {portal.name}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            ) : (
              <Link to={j.link.href.startsWith("#") ? `/services${j.link.href}` : j.link.href} className={cn("group mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#3D403D] px-4 text-sm font-semibold text-white transition hover:bg-[#14892A]", focus)}>
                {j.link.label}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            )}
          </div>
        );
    }
  };

  const cur = stages[at];
  const last = at === stages.length - 1;

  return (
    <motion.article
      initial={{ opacity: 0, y: reduce ? 0 : 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduce ? 0 : -10 }}
      transition={{ duration: 0.3, ease }}
      aria-labelledby={`${j.anchor}-title`}
      className="overflow-hidden rounded-[2rem] bg-white shadow-[0_40px_80px_-50px_rgba(16,93,29,0.55)] ring-1 ring-black/10"
    >
      <header className="flex flex-col gap-4 border-b border-black/5 p-6 sm:flex-row sm:items-start sm:p-8">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#3D403D] text-[#F0C88A] shadow-[0_14px_30px_-14px_rgba(16,93,29,0.9)]">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id={`${j.anchor}-title`} className="text-2xl font-bold leading-tight sm:text-3xl">
            {j.title}
          </h3>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F8F3] px-3 py-1 font-medium ring-1 ring-black/10">
              <MapPin className="h-3.5 w-3.5 text-[#117F21]" aria-hidden="true" />
              {j.where}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F8F3] px-3 py-1 font-medium ring-1 ring-black/10">
              <Clock className="h-3.5 w-3.5 text-[#117F21]" aria-hidden="true" />
              {j.standard ?? j.time}
            </span>
          </div>
        </div>
        <button type="button" aria-pressed={all} onClick={() => setAll((v) => !v)} className={cn("inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-xl px-3.5 text-sm font-semibold ring-1 transition", all ? "bg-[#E8F5E9] text-[#105D1D] ring-[#14892A]/40" : "text-gray-700 ring-black/10 hover:bg-[#F6F8F3]", focus)}>
          <ListChecks className="h-4 w-4" aria-hidden="true" />
          Show all on one page
        </button>
      </header>

      {all ? (
        <div className="space-y-8 p-6 sm:p-8">
          {stages.map((s, i) => (
            <section key={s} aria-labelledby={`${j.anchor}-all-${s}`}>
              <h4 id={`${j.anchor}-all-${s}`} className="flex items-center gap-3 text-lg font-bold">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F5E9] font-mono text-sm text-[#105D1D]">{i + 1}</span>
                {stageLabel[s]}
              </h4>
              <div className="mt-4">{body(s)}</div>
            </section>
          ))}
        </div>
      ) : (
        <>
          <nav aria-label="Stages" className="border-b border-black/5 bg-[#F6F8F3] px-4 py-4 sm:px-8">
            <ol className="relative flex justify-between gap-1">
              <span aria-hidden="true" className="absolute left-[10%] right-[10%] top-[21px] h-[3px] rounded-full bg-black/10" />
              <motion.span
                aria-hidden="true"
                className="absolute left-[10%] top-[21px] h-[3px] origin-left rounded-full bg-[#14892A]"
                style={{ width: "80%" }}
                initial={false}
                animate={{ scaleX: stages.length > 1 ? at / (stages.length - 1) : 0 }}
                transition={{ duration: 0.45, ease }}
              />
              {stages.map((s, i) => {
                const on = i === at;
                const past = i < at;
                return (
                  <li key={s} className="relative flex flex-1 justify-center">
                    <button type="button" aria-current={on ? "step" : undefined} onClick={() => go(i)} className={cn("group flex min-h-11 flex-col items-center gap-1.5 rounded-xl px-1 text-center", focus)}>
                      <span className={cn("flex h-[42px] w-[42px] items-center justify-center rounded-full font-mono text-sm font-bold ring-[3px] transition", on ? "bg-[#105D1D] text-white ring-[#105D1D] shadow-[0_10px_24px_-10px_rgba(16,93,29,0.9)]" : past ? "bg-[#14892A] text-white ring-[#14892A]" : "bg-white text-gray-600 ring-black/15 group-hover:ring-[#14892A]/50")}>
                        {past ? <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" /> : i + 1}
                        {past && <span className="sr-only">(seen)</span>}
                      </span>
                      <span className={cn("max-w-[5.5rem] text-xs font-semibold leading-tight", on ? "text-[#105D1D]" : "text-gray-600")}>{stageLabel[s]}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          <div className="p-6 sm:p-8">
            {/* The heading stays mounted so focus can move to it after Next/Back. */}
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-gray-600">
              {`Stage ${at + 1} of ${stages.length}`}
            </p>
            <h4 ref={headRef} tabIndex={-1} className="mt-1 scroll-mt-[calc(var(--hdr-h)+var(--strip-h)+24px)] text-xl font-bold focus:outline-none">
              {stageLabel[cur]}
            </h4>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={cur} initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : -8 }} transition={{ duration: 0.25, ease }} className="mt-5">
                {body(cur)}
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-6">
              <button type="button" onClick={() => go(at - 1)} disabled={at === 0} className={cn("inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-gray-700 ring-1 ring-black/10 transition hover:bg-[#F6F8F3] disabled:cursor-not-allowed disabled:opacity-40", focus)}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>
              {last ? (
                <button type="button" onClick={() => { setDone([]); go(0); }} className={cn("inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#105D1D] ring-1 ring-[#14892A]/30 transition hover:bg-[#E8F5E9]", focus)}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Start again
                </button>
              ) : (
                <button type="button" onClick={() => go(at + 1)} className={cn("group inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#105D1D] px-5 text-sm font-semibold text-white transition hover:bg-[#14892A]", focus)}>
                  <span>Next:</span> <span>{stageLabel[stages[at + 1]]}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </motion.article>
  );
}
