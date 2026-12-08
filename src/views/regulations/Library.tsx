"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import {
  ArrowDown, ArrowDownWideNarrow, ArrowRight, ArrowUpRight, Check, ChevronDown, Download, FileText, LayoutGrid, List,
  MessageCircle, Search, SlidersHorizontal, X,
} from "lucide-react";
import { Link } from "@/lib/router";
import { cn } from "@/lib/utils";
import { Spotlight, ease } from "@/views/about/primitives";
import { SectionHeading } from "@/views/theme/heading";
import { Drawer, focus } from "@/views/theme/ui";
import { library, type RegDoc } from "./library";
import { fmtDate, matchQuery, statusStyle, typeStyle, years } from "./search";

export type Filters = {
  q: string;
  types: string[];
  years: number[];
  who: string[];
  subjects: string[];
  status: string;
  sort: "new" | "old" | "az";
  view: "list" | "grid";
};

const TYPES: RegDoc["type"][] = ["Regulation", "Guideline", "Circular", "Framework", "Code"];
const WHO = ["PFAs", "PFCs", "Employers", "Contributors", "Retirees", "Informal sector", "Pension agents", "States & LGs", "Closed schemes", "All operators"];
const SUBJECTS = ["Investment", "Contributions & RSAs", "Benefits & retirement", "Governance & licensing", "Coverage & PPP", "Fees", "Technology & data", "Health"];
const STATUSES = ["Latest version", "Amended", "Revised version available", "Draft"];
const PAGE = 12;

const plural = (t: string) => (t === "Code" ? "Codes" : `${t}s`);
const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function applyFilters(f: Filters) {
  const { test, used } = matchQuery(f.q);
  const out = library.filter(
    (d) =>
      (!f.q.trim() || test(d)) &&
      (!f.types.length || f.types.includes(d.type)) &&
      (!f.years.length || f.years.includes(d.year)) &&
      (!f.who.length || d.appliesTo.some((w) => f.who.includes(w))) &&
      (!f.subjects.length || d.subjects.some((s) => f.subjects.includes(s))) &&
      (!f.status || d.status === f.status),
  );
  if (f.sort === "old") out.sort((a, b) => a.date.localeCompare(b.date));
  else if (f.sort === "az") out.sort((a, b) => a.title.localeCompare(b.title));
  else out.sort((a, b) => b.date.localeCompare(a.date));
  return { results: out, used };
}

/* ─────────────────────────── Type tabs ─────────────────────────── */

/** One row of document types. "Forms" live in Forms and checklists, so that tab is a link. */
function TypeTabs({ f, set }: { f: Filters; set: (p: Partial<Filters>) => void }) {
  const base = applyFilters({ ...f, types: [] }).results;
  const active = f.types.length === 0 ? "All" : f.types.length === 1 ? f.types[0] : "";
  const tabs = [{ key: "All", label: "All", n: base.length }, ...TYPES.map((t) => ({ key: t, label: plural(t), n: base.filter((d) => d.type === t).length }))];
  return (
    <div className="relative -mx-4 mt-10 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div role="group" aria-label="Document type" data-no-translate className="inline-flex min-w-max items-center gap-1 rounded-2xl bg-white p-1.5 ring-1 ring-black/10">
        <LayoutGroup id="reg-type-tabs">
          {tabs.map((t) => {
            const on = active === t.key;
            return (
              <button
                key={t.key}
                type="button"
                aria-pressed={on}
                onClick={() => set({ types: t.key === "All" ? [] : [t.key] })}
                className={cn("relative inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition", focus, on ? "text-white" : "text-gray-700 hover:bg-[#F4F7F2] hover:text-[#105D1D]")}
              >
                {on && <motion.span layoutId="reg-type-pill" aria-hidden="true" className="absolute inset-0 rounded-xl bg-[#3D403D]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                {t.key !== "All" && <span aria-hidden="true" className={cn("relative h-2 w-2 rounded-full", typeStyle[t.key as RegDoc["type"]].dot)} />}
                <span className="relative">{t.label}</span>
                <span className={cn("relative rounded-full px-2 text-xs tabular-nums", on ? "bg-black/25 text-[#F0C88A]" : "bg-gray-100 text-gray-600")}>{t.n}</span>
              </button>
            );
          })}
        </LayoutGroup>
        <span aria-hidden="true" className="mx-1 h-6 w-px bg-gray-200" />
        <Link
          to="/resources/forms-and-checklists"
          className={cn("relative inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-[#117F21] transition hover:bg-[#E8F5E9]", focus)}
        >
          Forms
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">(in Forms and checklists)</span>
        </Link>
      </div>
    </div>
  );
}

/* ─────────────────────────── Facets ─────────────────────────── */

export function FacetGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-gray-100 px-4 py-5 first:border-0 sm:px-5">
      <legend className="float-left mb-2 w-full px-1 text-xs font-bold uppercase tracking-[0.16em] text-gray-600">{title}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

export function CheckRow({ label, count, checked, onChange, dot }: { label: string; count: number; checked: boolean; onChange: () => void; dot?: string }) {
  return (
    <label
      className={cn(
        "group relative flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 text-[15px] transition",
        checked ? "bg-[#F4F7F2]" : "hover:bg-[#F4F7F2]",
        count === 0 && !checked && "opacity-50",
      )}
    >
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#FFD84D]",
          checked ? "border-[#14892A] bg-[#14892A] text-white" : "border-gray-400 bg-white group-hover:border-[#14892A]",
        )}
      >
        {checked && <Check className="h-4 w-4" strokeWidth={3} />}
      </span>
      {dot && <span aria-hidden="true" className={cn("h-2.5 w-2.5 shrink-0 rounded-full", dot)} />}
      <span className={cn("flex-1 leading-snug", checked ? "font-semibold text-[#164D20]" : "text-gray-700 group-hover:text-[#164D20]")}>{label}</span>
      <span className={cn("min-w-8 rounded-full px-2 py-0.5 text-center text-sm font-semibold tabular-nums transition", checked ? "bg-[#3D403D] text-white" : "bg-gray-100 text-gray-600")}>{count}</span>
    </label>
  );
}

function Facets({ f, set }: { f: Filters; set: (p: Partial<Filters>) => void }) {
  // Counts reflect the other active filters, so users can see what each choice would return.
  const countFor = (patch: Partial<Filters>) => applyFilters({ ...f, ...patch }).results;
  const typeBase = countFor({ types: [] });
  const yearBase = countFor({ years: [] });
  const whoBase = countFor({ who: [] });
  const subjBase = countFor({ subjects: [] });
  const statusBase = countFor({ status: "" });
  const maxYear = Math.max(...years.map((y) => yearBase.filter((d) => d.year === y).length), 1);

  return (
    <div>
      <FacetGroup title="Document type">
        <div data-no-translate>
        {TYPES.map((t) => (
          <CheckRow
            key={t}
            label={plural(t)}
            dot={typeStyle[t].dot}
            count={typeBase.filter((d) => d.type === t).length}
            checked={f.types.includes(t)}
            onChange={() => set({ types: toggle(f.types, t) })}
          />
        ))}
        </div>
      </FacetGroup>

      <FacetGroup title="Year issued">
        <div className="rounded-2xl bg-[#F4F7F2] p-3">
          {/* Pointer shortcut only (bars are under 24 px wide); "Choose years from a list" below is the accessible equivalent (WCAG 2.5.8). */}
          <div className="flex h-28 items-end gap-[3px]" aria-hidden="true">
            {years.map((y) => {
              const n = yearBase.filter((d) => d.year === y).length;
              const on = f.years.includes(y);
              return (
                <button
                  key={y}
                  type="button"
                  tabIndex={-1}
                  title={`${y} · ${n}`}
                  disabled={n === 0 && !on}
                  onClick={() => set({ years: toggle(f.years, y) })}
                  className="group relative flex h-full flex-1 items-end"
                >
                  <motion.span
                    layout
                    className={cn(
                      "block w-full rounded-t-[4px] transition-colors",
                      on ? "bg-[#CA8D32]" : f.years.length ? "bg-gray-300 group-hover:bg-[#14892A]/60" : "bg-gradient-to-t from-[#105D1D] to-[#36A045] group-hover:from-[#CA8D32] group-hover:to-[#F0C88A]",
                    )}
                    style={{ height: `${Math.max(n ? 6 : 2, (n / maxYear) * 100)}%` }}
                  />
                </button>
              );
            })}
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-xs text-gray-600">
            <span>{years[0]}</span>
            <span>{years[years.length - 1]}</span>
          </div>
        </div>
        <details className="group/yr mt-3">
          <summary className={cn("inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-[#117F21] hover:underline [&::-webkit-details-marker]:hidden", focus)}>
            Choose years from a list
            <ChevronDown className="h-4 w-4 transition-transform group-open/yr:rotate-180" aria-hidden="true" />
          </summary>
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Filter by year">
            {years.map((y) => {
              const n = yearBase.filter((d) => d.year === y).length;
              const on = f.years.includes(y);
              return (
                <button
                  key={y}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${y}: ${n} documents`}
                  disabled={n === 0 && !on}
                  onClick={() => set({ years: toggle(f.years, y) })}
                  className={cn(
                    "min-h-9 rounded-lg px-2 font-mono text-xs font-semibold ring-1 transition disabled:opacity-40",
                    focus,
                    on ? "bg-[#3D403D] text-white ring-[#3D403D]" : "bg-white text-[#164D20] ring-black/10 hover:ring-[#14892A]",
                  )}
                >
                  {y} <span className={on ? "text-white/85" : "text-gray-600"}>({n})</span>
                </button>
              );
            })}
          </div>
        </details>
        {f.years.length > 0 && (
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-600">
            {f.years.slice().sort().join(", ")}
            <button type="button" onClick={() => set({ years: [] })} className={cn("min-h-11 rounded-xl px-2 font-semibold text-[#117F21] underline underline-offset-2", focus)}>
              Clear years
            </button>
          </p>
        )}
      </FacetGroup>

      <FacetGroup title="Who it applies to">
        {WHO.map((w) => (
          <CheckRow key={w} label={w} count={whoBase.filter((d) => d.appliesTo.includes(w)).length} checked={f.who.includes(w)} onChange={() => set({ who: toggle(f.who, w) })} />
        ))}
      </FacetGroup>

      <FacetGroup title="Subject">
        {SUBJECTS.map((s) => (
          <CheckRow key={s} label={s} count={subjBase.filter((d) => d.subjects.includes(s)).length} checked={f.subjects.includes(s)} onChange={() => set({ subjects: toggle(f.subjects, s) })} />
        ))}
      </FacetGroup>

      <FacetGroup title="Status">
        {STATUSES.map((s) => (
          <CheckRow key={s} label={s} count={statusBase.filter((d) => d.status === s).length} checked={f.status === s} onChange={() => set({ status: f.status === s ? "" : s })} />
        ))}
      </FacetGroup>
    </div>
  );
}

/* ─────────────────────────── Results ─────────────────────────── */

const tags = (d: RegDoc) => [...d.appliesTo, ...d.subjects.filter((s) => s !== "General")].slice(0, 4);

function Chips({ d }: { d: RegDoc }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className={cn("rounded-full px-2.5 py-0.5 font-bold uppercase tracking-wider", typeStyle[d.type].chip)}>{d.type}</span>
      <span className={cn("rounded-full px-2.5 py-0.5 font-semibold ring-1", statusStyle[d.status])}>{d.status}</span>
      <span className="font-mono text-sm text-gray-600">
        <span className="sr-only">Issued </span>
        {fmtDate(d.date)}
      </span>
    </div>
  );
}

function PdfLink({ d, className }: { d: RegDoc; className?: string }) {
  return (
    <a
      href={d.pdf}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("relative z-10 inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:border-[#14892A] hover:bg-[#14892A] hover:text-white", focus, className)}
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      PDF
      <span className="sr-only">of {d.title} (opens in a new tab)</span>
    </a>
  );
}

const itemMotion = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
  transition: { duration: 0.3, delay: Math.min(i, 8) * 0.03, ease },
});

function ResultRow({ d, onOpen, i }: { d: RegDoc; onOpen: (id: string) => void; i: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.li layout={!reduce} {...itemMotion(i)}>
      <div className="group relative flex gap-4 px-5 py-5 transition hover:bg-[#F4F7F2]/70 has-[button:focus-visible]:outline has-[button:focus-visible]:outline-[3px] has-[button:focus-visible]:-outline-offset-[3px] has-[button:focus-visible]:outline-[#FFD84D] sm:gap-5 sm:px-6">
        <span aria-hidden="true" className={cn("absolute inset-y-0 left-0 w-1 origin-top scale-y-0 transition-transform duration-300 group-hover:scale-y-100", typeStyle[d.type].dot)} />
        <span aria-hidden="true" className="mt-0.5 hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F4F7F2] text-[#117F21] transition group-hover:bg-[#14892A] group-hover:text-white sm:flex">
          <FileText className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <Chips d={d} />
          <h3 className="mt-2 text-lg font-bold leading-snug text-[#164D20]">
            <button
              type="button"
              onClick={() => onOpen(d.id)}
              className="text-left after:absolute after:inset-0 after:content-[''] group-hover:text-[#117F21] focus-visible:outline-none group-has-[:focus-visible]:underline"
            >
              {d.title}
            </button>
          </h3>
          {d.summary && <p className="mt-1.5 line-clamp-2 text-base leading-relaxed text-gray-600">{d.summary}</p>}
          <p className="mt-3 flex flex-wrap gap-1.5">
            {tags(d).map((t) => (
              <span key={t} className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">{t}</span>
            ))}
          </p>
        </div>
        <PdfLink d={d} className="hidden self-center md:inline-flex" />
      </div>
    </motion.li>
  );
}

function ResultCard({ d, onOpen, i }: { d: RegDoc; onOpen: (id: string) => void; i: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      layout={!reduce}
      {...itemMotion(i)}
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-black/10 transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_28px_50px_-28px_rgba(16,93,29,0.55)] has-[button:focus-visible]:outline has-[button:focus-visible]:outline-[3px] has-[button:focus-visible]:outline-[#FFD84D]"
    >
      <span aria-hidden="true" className={cn("h-1.5 w-full", typeStyle[d.type].dot)} />
      <div className="flex flex-1 flex-col p-5">
        <Chips d={d} />
        <h3 className="mt-3 text-base font-bold leading-snug text-[#164D20]">
          <button
            type="button"
            onClick={() => onOpen(d.id)}
            className="line-clamp-4 text-left after:absolute after:inset-0 after:content-[''] group-hover:text-[#117F21] focus-visible:outline-none group-has-[:focus-visible]:underline"
          >
            {d.title}
          </button>
        </h3>
        <p className="mt-3 flex flex-wrap gap-1.5">
          {tags(d).slice(0, 3).map((t) => (
            <span key={t} className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">{t}</span>
          ))}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span aria-hidden="true" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#117F21]">
            Summary
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
          <PdfLink d={d} />
        </div>
      </div>
    </motion.li>
  );
}

/* ─────────────────────────── Library ─────────────────────────── */

export default function Library({ f, set, onOpen }: { f: Filters; set: (p: Partial<Filters>) => void; onOpen: (id: string) => void }) {
  const [shown, setShown] = useState(PAGE);
  const [drawer, setDrawer] = useState(false);
  const [draft, setDraft] = useState(f.q);
  const { results, used } = useMemo(() => applyFilters(f), [f]);
  const inputRef = useRef<HTMLInputElement>(null);
  const filterKey = JSON.stringify([f.q, f.types, f.years, f.who, f.subjects, f.status, f.sort]);

  useEffect(() => setDraft(f.q), [f.q]);
  useEffect(() => setShown(PAGE), [filterKey]);
  // Search as you type (debounced): results update live and the count is announced.
  useEffect(() => {
    if (draft === f.q) return;
    const t = window.setTimeout(() => set({ q: draft }), 250);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const chips = [
    ...(f.q ? [{ label: `“${f.q}”`, clear: () => set({ q: "" }) }] : []),
    ...f.types.map((t) => ({ label: t, clear: () => set({ types: f.types.filter((x) => x !== t) }) })),
    ...f.years.map((y) => ({ label: String(y), clear: () => set({ years: f.years.filter((x) => x !== y) }) })),
    ...f.who.map((w) => ({ label: w, clear: () => set({ who: f.who.filter((x) => x !== w) }) })),
    ...f.subjects.map((s) => ({ label: s, clear: () => set({ subjects: f.subjects.filter((x) => x !== s) }) })),
    ...(f.status ? [{ label: f.status, clear: () => set({ status: "" }) }] : []),
  ];
  const clearAll = () => set({ q: "", types: [], years: [], who: [], subjects: [], status: "" });
  const grid = f.view === "grid";

  return (
    <section id="library" aria-labelledby="library-title" className="scroll-mt-[160px] bg-[#F6F8F3] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading
          id="library-title"
          eyebrow="Regulatory library"
          title="Find any regulation, guideline or circular"
          highlight="regulation, guideline or circular"
          intro="Filter by type, year, who it applies to and subject. Abbreviations like RSA, PFA and PCC work too."
        />

        <TypeTabs f={f} set={set} />

        {/* Search, sort and view: sticks under the section bar */}
        <div className="sticky top-[calc(152px+var(--strip-h))] z-20 mt-4 rounded-2xl bg-white/95 p-1.5 shadow-[0_24px_50px_-30px_rgba(16,93,29,0.55)] ring-1 ring-black/10 backdrop-blur">
          <div className="flex flex-col gap-1.5 sm:flex-row">
            <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl pl-3 pr-1 has-[input:focus-visible]:outline has-[input:focus-visible]:outline-[3px] has-[input:focus-visible]:outline-[#FFD84D]">
              <Search className="h-5 w-5 shrink-0 text-[#117F21]" aria-hidden="true" />
              <span className="sr-only">Search the library</span>
              <input
                ref={inputRef}
                type="search"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Search titles, subjects or abbreviations"
                className="min-h-12 w-full min-w-0 bg-transparent text-base placeholder:text-gray-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {draft && (
                <button type="button" onClick={() => setDraft("")} aria-label="Clear search" className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-600 transition hover:bg-[#F4F7F2] hover:text-[#164D20]", focus)}>
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </label>
            <div className="flex gap-1.5">
              <label className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-xl bg-[#F4F7F2] px-3 text-gray-600 has-[select:focus-visible]:outline has-[select:focus-visible]:outline-[3px] has-[select:focus-visible]:outline-[#FFD84D] sm:flex-none">
                <ArrowDownWideNarrow className="h-4 w-4 shrink-0 text-[#117F21]" aria-hidden="true" />
                <span className="sr-only">Sort by</span>
                <select value={f.sort} onChange={(e) => set({ sort: e.target.value as Filters["sort"] })} className="min-h-11 min-w-0 flex-1 cursor-pointer bg-transparent text-sm font-semibold text-[#164D20] focus:outline-none">
                  <option value="new">Newest first</option>
                  <option value="old">Oldest first</option>
                  <option value="az">Title A–Z</option>
                </select>
              </label>
              <div role="group" aria-label="Show results as" className="hidden items-center rounded-xl bg-[#F4F7F2] p-1 sm:flex">
                {([["list", List, "List"], ["grid", LayoutGrid, "Grid"]] as const).map(([v, Icon, l]) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={f.view === v}
                    onClick={() => set({ view: v })}
                    title={l}
                    className={cn("flex h-10 w-11 items-center justify-center rounded-lg transition", focus, f.view === v ? "bg-[#3D403D] text-white shadow" : "text-gray-600 hover:text-[#105D1D]")}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">{l}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setDrawer(true)}
                aria-haspopup="dialog"
                className={cn("inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-[#3D403D] px-4 text-sm font-semibold text-white transition hover:bg-[#105D1D] lg:hidden", focus)}
              >
                <SlidersHorizontal className="h-4 w-4 text-[#F0C88A]" aria-hidden="true" />
                Filters
                {chips.length > 0 && <span className="rounded-full bg-[#F0C88A] px-1.5 text-xs font-bold text-[#1A1206]">{chips.length}</span>}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Facets: a column on large screens, a drawer below */}
          <aside id="reg-facets" aria-label="Filters" className="hidden overflow-hidden rounded-3xl bg-white ring-1 ring-black/10 lg:col-span-3 lg:block lg:self-start">
            <div className="flex min-h-14 items-center justify-between gap-2 bg-[#3D403D] px-5">
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-[#F0C88A]">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Filters
              </p>
              {chips.length > 0 && (
                <button type="button" onClick={clearAll} className={cn("min-h-11 rounded-lg px-2 text-sm font-semibold text-white underline underline-offset-2 hover:text-[#F0C88A]", focus)}>
                  Clear all
                </button>
              )}
            </div>
            <Facets f={f} set={set} />
          </aside>

          {/* Results */}
          <div className="min-w-0 lg:col-span-9">
            <div className="flex flex-wrap items-center gap-2">
              <p className="mr-2 text-base text-gray-600" aria-live="polite">
                <strong className="text-2xl font-bold tabular-nums text-[#164D20]">{results.length}</strong> of {library.length} documents
              </p>
              <LayoutGroup>
                <AnimatePresence initial={false}>
                  {chips.map((c) => (
                    <motion.button
                      layout
                      key={c.label}
                      type="button"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      onClick={c.clear}
                      className={cn("inline-flex min-h-11 items-center gap-2 rounded-full border border-[#14892A]/25 bg-[#E8F5E9] pl-4 pr-3 text-sm font-semibold text-[#105D1D] transition hover:border-[#14892A] hover:bg-[#14892A] hover:text-white", focus)}
                    >
                      {c.label}
                      <X className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only">Remove filter</span>
                    </motion.button>
                  ))}
                </AnimatePresence>
              </LayoutGroup>
              {chips.length > 1 && (
                <button type="button" onClick={clearAll} className={cn("min-h-11 rounded-xl px-2 text-sm font-semibold text-[#117F21] underline underline-offset-2", focus)}>
                  Clear all
                </button>
              )}
            </div>
            {used.length > 0 && <p className="mt-2 text-sm text-gray-600">Also matching: {used.join(" · ")}</p>}

            {results.length === 0 ? (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-3xl border border-dashed border-gray-300 bg-white p-8 text-center sm:p-10">
                <Search className="mx-auto h-10 w-10 text-gray-500" aria-hidden="true" />
                <h3 className="mt-4 text-xl font-bold text-[#164D20]">No documents match</h3>
                <p className="mx-auto mt-2 max-w-md text-base text-gray-600">
                  Try fewer words, remove a filter, or search for a topic such as “transfer”, “investment” or “benefits”.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={clearAll} className={cn("min-h-11 rounded-xl bg-[#14892A] px-5 text-sm font-semibold text-white transition hover:bg-[#105D1D]", focus)}>
                    Clear all filters
                  </button>
                  <button
                    type="button"
                    onClick={() => document.getElementById("chat-trigger")?.click()}
                    className={cn("inline-flex min-h-11 items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 text-sm font-semibold text-gray-700", focus)}
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Ask PenCom Assistant
                  </button>
                </div>
              </motion.div>
            ) : (
              <>
                {grid ? (
                  <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {results.slice(0, shown).map((d, i) => (
                        <ResultCard key={d.id} d={d} i={i} onOpen={onOpen} />
                      ))}
                    </AnimatePresence>
                  </ul>
                ) : (
                  <Spotlight color="rgba(20,137,42,0.07)" size={600} className="mt-5 overflow-hidden rounded-3xl bg-white ring-1 ring-black/10">
                    <ul className="divide-y divide-gray-100">
                      <AnimatePresence mode="popLayout" initial={false}>
                        {results.slice(0, shown).map((d, i) => (
                          <ResultRow key={d.id} d={d} i={i} onOpen={onOpen} />
                        ))}
                      </AnimatePresence>
                    </ul>
                  </Spotlight>
                )}
                {shown < results.length && (
                  <div className="mt-8 flex flex-col items-center gap-3">
                    <div className="h-1.5 w-56 overflow-hidden rounded-full bg-[#E8F5E9]" aria-hidden="true">
                      <motion.div className="h-full rounded-full bg-gradient-to-r from-[#14892A] to-[#CA8D32]" animate={{ width: `${(shown / results.length) * 100}%` }} />
                    </div>
                    <p className="text-sm text-gray-600">Showing {shown} of {results.length}</p>
                    <button
                      type="button"
                      onClick={() => setShown((s) => s + PAGE)}
                      className={cn("group inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#14892A]/30 bg-white px-6 text-sm font-semibold text-[#117F21] transition hover:border-[#14892A] hover:bg-[#E8F5E9]", focus)}
                    >
                      Show {Math.min(PAGE, results.length - shown)} more
                      <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Phones and tablets: the same filters in a side drawer */}
      <Drawer open={drawer} onClose={() => setDrawer(false)} labelledBy="reg-filters-title">
        <div className="flex min-h-full flex-col">
          <div className="relative overflow-hidden bg-[#3D403D] px-6 pb-6 pt-7 text-white">
            <div aria-hidden="true" className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#14892A] blur-3xl" />
            <h2 id="reg-filters-title" className="relative flex items-center gap-2 pr-14 text-xl font-bold">
              <SlidersHorizontal className="h-5 w-5 text-[#F0C88A]" aria-hidden="true" />
              Filter the library
            </h2>
            <p className="relative mt-1 text-sm text-white/85">Results update as you choose.</p>
          </div>
          <div className="flex-1">
            <Facets f={f} set={set} />
          </div>
          <div className="sticky bottom-0 flex gap-2 border-t border-gray-200 bg-white/95 p-4 backdrop-blur">
            {chips.length > 0 && (
              <button type="button" onClick={clearAll} className={cn("min-h-12 rounded-xl border border-gray-200 px-4 font-semibold text-gray-700", focus)}>
                Clear all
              </button>
            )}
            <button type="button" onClick={() => setDrawer(false)} className={cn("min-h-12 flex-1 rounded-xl bg-[#14892A] px-4 font-semibold text-white transition hover:bg-[#105D1D]", focus)}>
              Show {results.length} {results.length === 1 ? "document" : "documents"}
            </button>
          </div>
        </div>
      </Drawer>
    </section>
  );
}
