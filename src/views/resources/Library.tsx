"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { Link, useSearchParams } from "@/lib/router";
import { ArrowDown, ArrowDownWideNarrow, BookOpen, Download, Globe2, Headphones, Play, Printer, SlidersHorizontal, Search, Type, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Spotlight, ease, reveal } from "@/views/about/primitives";
import { Drawer, focus } from "@/views/theme/ui";
import { CheckRow, FacetGroup } from "@/views/regulations/Library";
import { SectionHeading } from "./compat";
import { forms, publications, type Publication } from "./publications";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const quarterly = publications
  .filter((p) => p.kind === "Quarterly report")
  .map((p) => {
    const m = p.period.match(/(\d{4})-Q(\d)/);
    const t = p.title.toLowerCase();
    const q = m ? Number(m[2]) : t.includes("first") ? 1 : t.includes("second") ? 2 : t.includes("third") ? 3 : t.includes("fourth") ? 4 : 0;
    const y = m ? Number(m[1]) : Number(p.title.match(/(20\d\d)/)?.[1] ?? p.year);
    return { ...p, q, qy: y };
  });
const annual = publications.filter((p) => p.kind === "Annual report").sort((a, b) => b.year - a.year);
const other = publications.filter((p) => p.kind === "Publication");
const booklets = publications
  .filter((p) => p.kind === "FAQ booklet")
  .map((p) => {
    const m = p.title.match(/hausa|yoruba|igbo|pidgin/i)?.[0];
    return { ...p, lang: m ? m[0].toUpperCase() + m.slice(1).toLowerCase() : null };
  });

/* ─────────────────────────── 3D cover ─────────────────────────── */

function Cover({ p, label, big, tone }: { p: Publication; label: string; big: string; tone: "green" | "gold" | "ink" }) {
  const reduce = useReducedMotion();
  const bg = { green: "from-[#105D1D] via-[#14892A] to-[#36A045]", gold: "from-[#9A6F06] via-[#CA8D32] to-[#F0C88A]", ink: "from-[#1D3323] via-[#1F2E20] to-[#105D1D]" }[tone];
  return (
    <a href={p.pdf} target="_blank" rel="noopener noreferrer" className="group block [perspective:1200px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-[#FFD84D]">
      <motion.span
        className="relative block aspect-[3/4] w-full [transform-style:preserve-3d]"
        initial={{ rotateY: reduce ? 0 : -18 }}
        whileInView={{ rotateY: reduce ? 0 : -12 }}
        whileHover={reduce ? undefined : { rotateY: 0, y: -10 }}
        transition={{ type: "spring", stiffness: 160, damping: 18 }}
      >
        <span className={cn("absolute inset-0 overflow-hidden rounded-r-2xl rounded-l-md bg-gradient-to-br p-6 text-white shadow-[20px_30px_60px_-20px_rgba(0,0,0,0.55)]", bg)}>
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/30 to-transparent" />
          <span className="relative flex h-full flex-col">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/85">National Pension Commission</span>
            <span className="mt-auto block text-6xl font-black leading-none tracking-tighter text-white/95">{big}</span>
            <span className="mt-3 block text-lg font-bold leading-tight">{label}</span>
            <span className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
              <Download className="h-3.5 w-3.5" aria-hidden="true" /> PDF
            </span>
          </span>
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/0 to-white/25 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        </span>
      </motion.span>
      <span className="mt-4 block text-center text-sm text-gray-500">Published {fmt(p.date)}<span className="sr-only">. {p.title}, opens in a new tab</span></span>
    </a>
  );
}

/* ─────────────────────────── Publications library ─────────────────────────── */

/**
 * Facets kept in the URL so every view can be shared: ?kind=quarterly,annual &year=2025 &language=igbo &q= &sort=old.
 * "language" (not "lang"): ?lang= is the site's translation switch.
 */
const KINDS = [
  { slug: "quarterly", kind: "Quarterly report", label: "Quarterly reports", dot: "bg-[#14892A]" },
  { slug: "monthly", kind: "Monthly report", label: "Monthly reports", dot: "bg-[#7CC48A]" },
  { slug: "annual", kind: "Annual report", label: "Annual reports", dot: "bg-[#1D3323]" },
  { slug: "accounts", kind: "Annual accounts", label: "Annual accounts", dot: "bg-gray-400" },
  { slug: "booklets", kind: "FAQ booklet", label: "Question-and-answer booklets", dot: "bg-[#CB9615]" },
  { slug: "other", kind: "Publication", label: "Other publications", dot: "bg-[#B9D9BE]" },
] as const;
const LANGS = [
  { slug: "english", label: "English", code: "en" },
  { slug: "hausa", label: "Hausa", code: "ha" },
  { slug: "yoruba", label: "Yorùbá", code: "yo" },
  { slug: "igbo", label: "Igbo", code: "ig" },
  { slug: "pidgin", label: "Naijá (Pidgin)", code: "pcm" },
] as const;
const PAGE = 12;

type Pub = Publication & { kslug: string; lslug: string; q: number };
const pubs: Pub[] = publications.map((p) => {
  const k = KINDS.find((x) => x.kind === p.kind)!;
  const l = p.title.match(/hausa|yoruba|igbo|pidgin/i)?.[0]?.toLowerCase() ?? "english";
  const qz = quarterly.find((x) => x.pdf === p.pdf);
  return { ...p, kslug: k.slug, lslug: l, q: qz?.q ?? 0 };
});
const pubYears = Array.from(new Set(pubs.map((p) => p.year))).sort((a, b) => b - a);

type PubFilters = { kind: string[]; year: number[]; language: string[]; q: string; sort: "new" | "old" | "az" };
const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);
function readFilters(params: URLSearchParams): PubFilters {
  const sort = params.get("sort");
  return {
    kind: list(params.get("kind")).filter((k) => KINDS.some((x) => x.slug === k)),
    year: list(params.get("year")).map(Number).filter((y) => pubYears.includes(y)),
    language: list(params.get("language")).filter((l) => LANGS.some((x) => x.slug === l)),
    q: params.get("q") ?? "",
    sort: sort === "old" || sort === "az" ? sort : "new",
  };
}
function applyPub(f: PubFilters) {
  const t = f.q.trim().toLowerCase();
  const out = pubs.filter(
    (p) =>
      (!f.kind.length || f.kind.includes(p.kslug)) &&
      (!f.year.length || f.year.includes(p.year)) &&
      (!f.language.length || f.language.includes(p.lslug)) &&
      (!t || `${p.title} ${p.kind} ${p.period}`.toLowerCase().includes(t)),
  );
  return out.sort((a, b) => (f.sort === "az" ? a.title.localeCompare(b.title) : f.sort === "old" ? a.date.localeCompare(b.date) || a.period.localeCompare(b.period) : b.date.localeCompare(a.date) || b.period.localeCompare(a.period)));
}
const flip = <T,>(xs: T[], v: T) => (xs.includes(v) ? xs.filter((x) => x !== v) : [...xs, v]);

/** The small "cover" on each result: what the document is at a glance (quarter, month, year or language). */
function Badge({ p }: { p: Pub }) {
  const month = p.kind === "Monthly report" && /^\d{4}-\d{2}$/.test(p.period) ? MONTHS[Number(p.period.slice(5)) - 1] : null;
  const lang = LANGS.find((l) => l.slug === p.lslug);
  const [big, small, tone] =
    p.kind === "Quarterly report" ? [p.q ? `Q${p.q}` : "Q", String(p.year), "bg-gradient-to-br from-[#105D1D] to-[#14892A] text-white"]
    : month ? [month, String(p.year), "bg-[#E8F5E9] text-[#105D1D] ring-1 ring-inset ring-[#14892A]/20"]
    : p.kind === "Annual report" ? [String(p.year), "Annual", "bg-gradient-to-br from-[#1D3323] to-[#105D1D] text-[#F0C88A]"]
    : p.kind === "Annual accounts" ? [String(p.year), "Accounts", "bg-gray-100 text-gray-700"]
    : p.kind === "FAQ booklet" ? [lang && lang.slug !== "english" ? lang.code.toUpperCase() : "FAQ", "Booklet", "bg-[#FDF3DC] text-[#6B4A00] ring-1 ring-inset ring-[#CB9615]/30"]
    : [String(p.year), "Issue", "bg-[#F4F7F2] text-[#105D1D] ring-1 ring-inset ring-black/5"];
  return (
    <span aria-hidden="true" data-no-translate className={cn("relative flex h-16 w-14 shrink-0 flex-col items-center justify-center overflow-hidden rounded-r-xl rounded-l-[5px] shadow-sm transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md", tone)}>
      <span className="absolute inset-y-0 left-0 w-1 bg-black/15" />
      <span className={cn("font-black leading-none tracking-tight", big.length > 3 ? "text-[15px]" : "text-lg")}>{big}</span>
      <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide opacity-90">{small}</span>
    </span>
  );
}

function PubRow({ p, i }: { p: Pub; i: number }) {
  const lang = LANGS.find((l) => l.slug === p.lslug)!;
  return (
    <motion.li initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: Math.min(i % PAGE, 8) * 0.03, ease }}>
      <a
        href={p.pdf}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-full items-center gap-4 rounded-2xl bg-white p-3 pr-4 ring-1 ring-black/10 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-30px_rgba(16,93,29,0.55)] hover:ring-[#14892A]/40 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]"
      >
        <Badge p={p} />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug text-[#164D20] group-hover:text-[#117F21]">{p.title}</span>
          <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-600">
            <span>{p.kind}</span>
            <span aria-hidden="true">·</span>
            <span>{`Published ${fmt(p.date)}`}</span>
            {lang.slug !== "english" && <span lang={lang.code} className="rounded-full bg-[#FDF3DC] px-2 py-0.5 font-semibold text-[#6B4A00]">{lang.label}</span>}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-center gap-1 text-gray-500 transition group-hover:text-[#117F21]">
          <Download className="h-5 w-5 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
          <span className="text-[11px] font-bold">PDF</span>
        </span>
        <span className="sr-only">, opens in a new tab</span>
      </a>
    </motion.li>
  );
}

function PubFacets({ f, set }: { f: PubFilters; set: (p: Partial<PubFilters>) => void }) {
  // Counts reflect the other active filters, so each choice shows what it would return.
  const kindBase = applyPub({ ...f, kind: [] });
  const yearBase = applyPub({ ...f, year: [] });
  const langBase = applyPub({ ...f, language: [] });
  return (
    <div>
      <FacetGroup title="Type">
        {KINDS.map((k) => (
          <CheckRow key={k.slug} label={k.label} dot={k.dot} count={kindBase.filter((p) => p.kslug === k.slug).length} checked={f.kind.includes(k.slug)} onChange={() => set({ kind: flip(f.kind, k.slug) })} />
        ))}
      </FacetGroup>
      <FacetGroup title="Year">
        <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Filter by year">
          {pubYears.map((y) => {
            const n = yearBase.filter((p) => p.year === y).length;
            const on = f.year.includes(y);
            return (
              <button
                key={y}
                type="button"
                aria-pressed={on}
                aria-label={`${y}: ${n} publications`}
                disabled={n === 0 && !on}
                onClick={() => set({ year: flip(f.year, y) })}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center rounded-xl font-mono text-[13px] font-semibold leading-tight ring-1 transition disabled:opacity-40",
                  focus,
                  on ? "bg-[#3D403D] text-white ring-[#3D403D]" : "bg-white text-[#164D20] ring-black/10 hover:ring-[#14892A]",
                )}
              >
                {y}
                <span className={cn("text-[11px] font-normal", on ? "text-white/85" : "text-gray-600")}>{n}</span>
              </button>
            );
          })}
        </div>
        {f.year.length > 0 && (
          <button type="button" onClick={() => set({ year: [] })} className={cn("mt-2 min-h-11 rounded-xl px-2 text-sm font-semibold text-[#117F21] underline underline-offset-2", focus)}>
            Clear years
          </button>
        )}
      </FacetGroup>
      <FacetGroup title="Language">
        {LANGS.map((l) => (
          <CheckRow key={l.slug} label={l.label} count={langBase.filter((p) => p.lslug === l.slug).length} checked={f.language.includes(l.slug)} onChange={() => set({ language: flip(f.language, l.slug) })} />
        ))}
      </FacetGroup>
    </div>
  );
}

export function Publications() {
  const [params, setParams] = useSearchParams();
  const f = useMemo(() => readFilters(params), [params]);
  const results = useMemo(() => applyPub(f), [f]);
  const [shown, setShown] = useState(PAGE);
  const [drawer, setDrawer] = useState(false);
  const [draft, setDraft] = useState(f.q);
  const filterKey = JSON.stringify(f);

  const set = (patch: Partial<PubFilters>) => {
    const n = { ...f, ...patch };
    const next = new URLSearchParams(params);
    const put = (k: string, v: string) => (v ? next.set(k, v) : next.delete(k));
    put("kind", n.kind.join(","));
    put("year", n.year.join(","));
    put("language", n.language.join(","));
    put("q", n.q.trim());
    put("sort", n.sort === "new" ? "" : n.sort);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  useEffect(() => setDraft(f.q), [f.q]);
  useEffect(() => setShown(PAGE), [filterKey]);
  // Search as you type (debounced); the result count below is announced.
  useEffect(() => {
    if (draft === f.q) return;
    const t = window.setTimeout(() => set({ q: draft }), 250);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const chips = [
    ...(f.q ? [{ label: `“${f.q}”`, clear: () => set({ q: "" }) }] : []),
    ...f.kind.map((k) => ({ label: KINDS.find((x) => x.slug === k)!.label, clear: () => set({ kind: f.kind.filter((x) => x !== k) }) })),
    ...f.year.map((y) => ({ label: String(y), clear: () => set({ year: f.year.filter((x) => x !== y) }) })),
    ...f.language.map((l) => ({ label: LANGS.find((x) => x.slug === l)!.label, clear: () => set({ language: f.language.filter((x) => x !== l) }) })),
  ];
  const clearAll = () => set({ kind: [], year: [], language: [], q: "" });

  const latestQ = quarterly.slice().sort((a, b) => b.qy - a.qy || b.q - a.q)[0];
  const magazine = other.find((o) => /chronicles/i.test(o.title)) ?? other[0];

  return (
    <section id="publications" aria-labelledby="pub-title" className="relative scroll-mt-[160px] overflow-hidden bg-gradient-to-b from-white to-[#F4F7F2] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading id="pub-title" eyebrow="Publications" title="Reports on the pension industry" highlight="pension industry" intro={`${publications.length} reports and publications, from monthly figures to annual reports. Every one is the official PDF.`} />
        <Link to="/resources/reports/q1-2026" className="group mt-8 flex flex-col justify-between gap-3 rounded-3xl bg-gradient-to-r from-[#105D1D] to-[#14892A] p-6 text-white transition hover:shadow-xl focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D] sm:flex-row sm:items-center">
          <span><span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#F0C88A]">New · Read online</span><span className="mt-1 block text-lg font-bold">Q1 2026 Quarterly Industry Report</span><span className="block text-sm text-white/85">The dashboard, the Director-General’s read and the priorities for Q2, as a web page.</span></span>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#CA8D32] px-4 py-2.5 font-semibold text-[#1A1206]">Read the report <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span></span>
        </Link>

        {/* Featured covers */}
        <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-3 lg:gap-14 lg:px-10">
          {latestQ && <motion.div {...reveal}><Cover p={latestQ} label={`Quarter ${latestQ.q} report`} big={`Q${latestQ.q} ’${String(latestQ.qy).slice(2)}`} tone="green" /></motion.div>}
          {annual[0] && <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.1 }}><Cover p={annual[0]} label="Annual report" big={String(annual[0].year)} tone="ink" /></motion.div>}
          {magazine && <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.2 }}><Cover p={magazine} label={magazine.title} big={String(magazine.year)} tone="gold" /></motion.div>}
        </div>

        {/* Library: quick type row, search and sort, facets beside the results */}
        <div id="pub-library" className="mt-16 scroll-mt-[160px]">
          <h3 className="text-2xl font-bold text-[#0E2414]">Browse every publication</h3>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]" role="group" aria-label="Quick filter by type">
            {[{ slug: "", label: "All", n: publications.length }, ...KINDS.map((k) => ({ slug: k.slug, label: k.label, n: pubs.filter((p) => p.kslug === k.slug).length }))].map((k) => {
              const on = k.slug ? f.kind.length === 1 && f.kind[0] === k.slug : f.kind.length === 0;
              return (
                <button
                  key={k.slug || "all"}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set({ kind: k.slug ? [k.slug] : [] })}
                  className={cn("relative inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition", focus, on ? "bg-[#3D403D] text-white" : "bg-white text-gray-700 ring-1 ring-black/10 hover:text-[#117F21] hover:ring-[#14892A]/40")}
                >
                  {k.label}
                  <span className={cn("rounded-full px-1.5 text-xs tabular-nums", on ? "bg-[#F0C88A] text-[#1A1206]" : "bg-gray-100 text-gray-600")}>{k.n}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 rounded-2xl bg-white p-1.5 shadow-[0_24px_50px_-30px_rgba(16,93,29,0.45)] ring-1 ring-black/10">
            <div className="flex flex-col gap-1.5 sm:flex-row">
              <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl pl-3 pr-1 has-[input:focus-visible]:outline has-[input:focus-visible]:outline-[3px] has-[input:focus-visible]:outline-[#FFD84D]">
                <Search className="h-5 w-5 shrink-0 text-[#117F21]" aria-hidden="true" />
                <span className="sr-only">Search publications</span>
                <input
                  type="search"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Search titles, for example “Q4” or “2024”"
                  className="min-h-12 w-full min-w-0 bg-transparent text-base placeholder:text-gray-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                />
                {draft && (
                  <button type="button" onClick={() => setDraft("")} aria-label="Clear search" className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-600 transition hover:bg-[#F4F7F2]", focus)}>
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
              </label>
              <div className="flex gap-1.5">
                <label className="flex min-h-12 min-w-0 flex-1 items-center gap-2 rounded-xl bg-[#F4F7F2] px-3 text-gray-600 has-[select:focus-visible]:outline has-[select:focus-visible]:outline-[3px] has-[select:focus-visible]:outline-[#FFD84D] sm:flex-none">
                  <ArrowDownWideNarrow className="h-4 w-4 shrink-0 text-[#117F21]" aria-hidden="true" />
                  <span className="sr-only">Sort by</span>
                  <select value={f.sort} onChange={(e) => set({ sort: e.target.value as PubFilters["sort"] })} className="min-h-11 min-w-0 flex-1 cursor-pointer bg-transparent text-sm font-semibold text-[#164D20] focus:outline-none">
                    <option value="new">Newest first</option>
                    <option value="old">Oldest first</option>
                    <option value="az">Title A–Z</option>
                  </select>
                </label>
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
            <aside aria-label="Filters" className="hidden overflow-hidden rounded-3xl bg-white ring-1 ring-black/10 lg:col-span-3 lg:block lg:self-start">
              <PubFacets f={f} set={set} />
            </aside>

            <div className="lg:col-span-9">
              <div className="flex flex-wrap items-center gap-2">
                <p className="mr-2 text-sm font-semibold text-gray-700" aria-live="polite" aria-atomic="true">
                  {results.length === 1 ? "1 publication" : `${results.length} publications`}
                </p>
                <AnimatePresence initial={false}>
                  {chips.map((c) => (
                    <motion.button
                      key={c.label}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      type="button"
                      onClick={c.clear}
                      aria-label={`Remove filter: ${c.label}`}
                      className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#E8F5E9] pl-3 pr-2 text-sm font-semibold text-[#105D1D] transition hover:bg-[#d6eed9]", focus)}
                    >
                      {c.label}
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.button>
                  ))}
                </AnimatePresence>
                {chips.length > 1 && (
                  <button type="button" onClick={clearAll} className={cn("min-h-9 rounded-full px-2 text-sm font-semibold text-[#117F21] underline underline-offset-2", focus)}>
                    Clear all
                  </button>
                )}
              </div>

              {results.length ? (
                <>
                  <ul className="mt-4 grid grid-cols-1 gap-3 xl:grid-cols-2">
                    {results.slice(0, shown).map((p, i) => <PubRow key={p.pdf} p={p} i={i} />)}
                  </ul>
                  {shown < results.length && (
                    <div className="mt-8 flex flex-col items-center gap-3">
                      <div className="h-1.5 w-56 overflow-hidden rounded-full bg-[#E8F5E9]" aria-hidden="true">
                        <motion.div className="h-full rounded-full bg-gradient-to-r from-[#14892A] to-[#CA8D32]" animate={{ width: `${(shown / results.length) * 100}%` }} />
                      </div>
                      <p className="text-sm text-gray-600">{`Showing ${shown} of ${results.length} items`}</p>
                      <button
                        type="button"
                        onClick={() => setShown((s) => s + PAGE)}
                        className={cn("group inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#14892A]/30 bg-white px-6 text-sm font-semibold text-[#117F21] transition hover:border-[#14892A] hover:bg-[#E8F5E9]", focus)}
                      >
                        {`Show ${Math.min(PAGE, results.length - shown)} more`}
                        <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="mt-4 rounded-3xl border-2 border-dashed border-gray-200 bg-white p-10 text-center">
                  <p className="text-lg font-bold text-[#164D20]">No publications match</p>
                  <p className="mt-1 text-gray-600">Try fewer filters or another word.</p>
                  <button type="button" onClick={clearAll} className={cn("mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#14892A] px-5 font-semibold text-white hover:bg-[#105D1D]", focus)}>
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Drawer open={drawer} onClose={() => setDrawer(false)} labelledBy="pub-filters-title">
        <div className="flex min-h-full flex-col">
          <div className="relative overflow-hidden bg-[#3D403D] px-6 pb-6 pt-7 text-white">
            <div aria-hidden="true" className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#14892A] blur-3xl" />
            <h2 id="pub-filters-title" className="relative flex items-center gap-2 pr-14 text-xl font-bold">
              <SlidersHorizontal className="h-5 w-5 text-[#F0C88A]" aria-hidden="true" />
              Filter publications
            </h2>
            <p className="relative mt-1 text-sm text-white/85">Results update as you choose.</p>
          </div>
          <div className="flex-1">
            <PubFacets f={f} set={set} />
          </div>
          <div className="sticky bottom-0 flex gap-2 border-t border-gray-200 bg-white/95 p-4 backdrop-blur">
            {chips.length > 0 && (
              <button type="button" onClick={clearAll} className={cn("min-h-12 rounded-xl border border-gray-200 px-4 font-semibold text-gray-700", focus)}>
                Clear all
              </button>
            )}
            <button type="button" onClick={() => setDrawer(false)} className={cn("min-h-12 flex-1 rounded-xl bg-[#14892A] px-4 font-semibold text-white transition hover:bg-[#105D1D]", focus)}>
              {results.length === 1 ? "Show 1 publication" : `Show ${results.length} publications`}
            </button>
          </div>
        </div>
      </Drawer>
    </section>
  );
}

/* ─────────────────────────── Forms & downloads ─────────────────────────── */

const langNames: Record<string, string> = { Hausa: "Hausa", Yoruba: "Yorùbá", Igbo: "Igbo", Pidgin: "Naijá (Pidgin)" };

export function Downloads() {
  return (
    <section id="downloads" aria-labelledby="dl-title" className="scroll-mt-[160px] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading id="dl-title" eyebrow="Forms and downloads" title="Forms, booklets and templates" highlight="booklets" />
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-gray-500">Forms</h3>
            <ul className="mt-4 space-y-2">
              {forms.map((f, i) => (
                <motion.li key={f.pdf} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.05, ease }}>
                  <a href={f.pdf} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white px-5 py-4 transition hover:border-[#14892A]/40 hover:shadow-md focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]">
                    <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-[11px] font-bold", f.ext === "PDF" ? "bg-[#FDE8E8] text-[#B52026]" : "bg-[#E3F2FD] text-[#0B4F8A]")}>{f.ext}</span>
                    <span className="flex-1 font-semibold text-[#164D20] group-hover:text-[#117F21]">{f.title}</span>
                    <Download className="h-4 w-4 text-gray-500 transition group-hover:translate-y-0.5 group-hover:text-[#117F21]" aria-hidden="true" />
                    <span className="sr-only">({f.ext}, opens in a new tab)</span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-gray-500">Employer, benefit and transfer forms are issued by your PFA. Ask your PFA for the current version.</p>
          </div>

          <div className="lg:col-span-5">
            <Spotlight color="rgba(240,200,138,0.2)" className="h-full rounded-3xl bg-gradient-to-br from-[#105D1D] via-[#105D1D] to-[#14892A] p-7 text-white">
              <Globe2 className="relative h-9 w-9 text-[#F0C88A]" aria-hidden="true" />
              <h3 className="relative mt-4 text-2xl font-bold">In your language</h3>
              <p className="relative mt-2 text-white/90">Micro Pension questions and answers in Nigerian languages.</p>
              <ul className="relative mt-6 grid grid-cols-2 gap-3">
                {booklets.filter((b) => b.lang).map((b) => (
                  <li key={b.pdf}>
                    <a href={b.pdf} target="_blank" rel="noopener noreferrer" lang={b.lang === "Hausa" ? "ha" : b.lang === "Yoruba" ? "yo" : b.lang === "Igbo" ? "ig" : "pcm"} className="group flex min-h-20 flex-col justify-between rounded-2xl border border-white/15 bg-white/10 p-4 transition hover:-translate-y-0.5 hover:border-[#F0C88A]/60 hover:bg-white/15 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]">
                      <span className="text-lg font-bold">{langNames[b.lang!]}</span>
                      <span className="flex items-center gap-1 text-xs text-white/85"><Download className="h-3.5 w-3.5" aria-hidden="true" /> PDF</span>
                    </a>
                  </li>
                ))}
              </ul>
              {booklets.filter((b) => !b.lang).map((b) => (
                <a key={b.pdf} href={b.pdf} target="_blank" rel="noopener noreferrer" className="relative mt-3 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 text-sm font-semibold transition hover:bg-white/10">
                  <BookOpen className="h-4 w-4 shrink-0 text-[#F0C88A]" aria-hidden="true" />
                  <span className="flex-1">{b.title}</span>
                  <Download className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </Spotlight>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── Learning ─────────────────────────── */

const videos = [
  // Titles and descriptions to be confirmed by Corporate Communications.
  { src: "/highlight-video2.mp4", poster: "/images/site/video-poster-team.webp", title: "PenCom at work", body: "A short film from the National Pension Commission." },
  { src: "/highlight-video.mp4", poster: "/images/site/video-poster-elders.webp", title: "PenCom highlights", body: "A short highlights film from the National Pension Commission." },
];

export function Learning({ openGuides }: { openGuides: () => void }) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const v = videos[current];

  return (
    <section id="learning" aria-labelledby="learn-title" className="relative isolate scroll-mt-[160px] overflow-hidden bg-[#3D403D] py-20 text-white sm:py-28">
      <div aria-hidden="true" className="absolute -right-32 top-0 -z-10 h-[480px] w-[480px] rounded-full bg-[#14892A]/40 blur-[150px]" />
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading id="learn-title" dark eyebrow="Learning" title="Watch, listen and learn" highlight="listen and learn" intro="Videos about the scheme, and reading aids for every guide: listen aloud, bigger text, printable checklists." />

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-black shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)]">
              {playing ? (
                <video key={v.src} ref={ref} controls autoPlay poster={v.poster} className="aspect-video w-full" preload="metadata">
                  <source src={v.src} type="video/mp4" />
                </video>
              ) : (
                <button type="button" onClick={() => setPlaying(true)} className="group relative block aspect-video w-full text-left focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-[#FFD84D]">
                  <img src={v.poster} alt="" className="absolute inset-0 h-full w-full object-cover opacity-75 transition duration-700 group-hover:scale-105" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#105D1D] shadow-2xl transition group-hover:scale-110">
                    <Play className="ml-1 h-8 w-8 fill-current" aria-hidden="true" />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 p-6">
                    <span className="block text-2xl font-bold">{v.title}</span>
                    <span className="mt-1 block text-white/90">{v.body}</span>
                  </span>
                  <span className="sr-only">Play video</span>
                </button>
              )}
            </div>
            <p className="mt-3 text-xs text-white/85">Captions and transcripts will be added before launch.</p>
          </div>

          <div className="space-y-3 lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/85">Playlist</p>
            {videos.map((x, i) => (
              <button key={x.src} type="button" aria-current={i === current ? "true" : undefined} onClick={() => { setCurrent(i); setPlaying(true); }} className={cn("flex w-full items-center gap-4 rounded-2xl border p-3 text-left transition focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]", i === current ? "border-[#F0C88A]/50 bg-white/10" : "border-white/10 hover:bg-white/5")}>
                <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl">
                  <img src={x.poster} alt="" className="h-full w-full object-cover" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/30"><Play className="h-5 w-5 fill-white text-white" aria-hidden="true" /></span>
                </span>
                <span>
                  <span className="block font-semibold">{x.title}</span>
                  <span className="mt-0.5 line-clamp-2 block text-xs text-white/85">{x.body}</span>
                </span>
              </button>
            ))}

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="font-semibold">Reading aids in every guide</p>
              <ul className="mt-3 space-y-2 text-sm text-white/90">
                <li className="flex items-center gap-2"><Headphones className="h-4 w-4 text-[#F0C88A]" aria-hidden="true" /> Listen to the guide read aloud</li>
                <li className="flex items-center gap-2"><Type className="h-4 w-4 text-[#F0C88A]" aria-hidden="true" /> Make the text bigger</li>
                <li className="flex items-center gap-2"><Printer className="h-4 w-4 text-[#F0C88A]" aria-hidden="true" /> Print a checklist to take with you</li>
              </ul>
              <button type="button" onClick={openGuides} className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#CA8D32] px-4 text-sm font-semibold text-[#1A1206] hover:bg-[#D69B45]">
                Browse the guides
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
