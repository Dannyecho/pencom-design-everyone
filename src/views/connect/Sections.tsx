"use client";

import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "@/lib/router";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowRight, Calendar, Check, ChevronDown, Clock, Landmark, MapPin, Navigation, Phone, Search, Video, Mic, Newspaper, Image as ImageIcon, Megaphone } from "lucide-react";
import { latestNews } from "@/lib/data";
import { newsPath } from "@/views/news/data";
import { cn } from "@/lib/utils";
import { Spotlight, ease, reveal } from "@/views/about/primitives";
import { SectionHeading } from "@/views/theme/heading";
import { abuja, allStates, headOffice, offices, social, topics } from "./data";
import { loadCases } from "./CaseForm";

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const mapsUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

/* ─────────────────────────── Case tracker ─────────────────────────── */

const STAGES = ["Received", "Assigned to a team", "Under review", "Resolved"];

export function Tracker({ prefill }: { prefill: string | null }) {
  const [ref, setRef] = useState("");
  const [result, setResult] = useState<null | { ref: string; stage: number; date: string; topic: string; sample?: boolean } | "none">(null);
  const reduce = useReducedMotion();

  const look = (r: string) => {
    const q = r.trim().toUpperCase();
    if (!q) return;
    if (q === "PC-SAMPLE") {
      setResult({ ref: q, stage: 2, date: new Date(Date.now() - 6 * 864e5).toISOString(), topic: "Complain about a PFA", sample: true });
      return;
    }
    const c = loadCases().find((x) => x.ref === q);
    setResult(c ? { ref: c.ref, stage: 0, date: c.date, topic: topics.find((t) => t.id === c.topic)?.label ?? "" } : "none");
  };

  useEffect(() => {
    if (prefill) {
      setRef(prefill);
      look(prefill);
    }
  }, [prefill]);

  return (
    <section id="track" aria-labelledby="track-title" className="relative isolate scroll-mt-[160px] overflow-hidden bg-[#3D403D] py-20 text-white sm:py-24">
      <div aria-hidden="true" className="absolute -right-32 top-0 -z-10 h-[420px] w-[420px] rounded-full bg-[#14892A]/40 blur-[140px]" />
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading stacked id="track-title" dark eyebrow="Case tracker" title="Track your case" highlight="your case" intro="Enter the reference we gave you. No sign-in needed." />
          <form role="search" onSubmit={(e) => { e.preventDefault(); look(ref); }} className="mt-8 flex gap-2 rounded-2xl bg-white p-2">
            <label htmlFor="track-ref" className="sr-only">Case reference</label>
            <input id="track-ref" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. PC-2611-AB12C" autoComplete="off" className="min-h-12 w-full rounded-xl px-3 font-mono uppercase text-gray-900 placeholder:font-sans placeholder:normal-case placeholder:text-gray-400 focus:outline-none" />
            <button type="submit" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-[#14892A] px-5 font-semibold text-white hover:bg-[#3D403D] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]">
              <Search className="h-4 w-4" aria-hidden="true" /> Track
            </button>
          </form>
          <p className="mt-3 text-sm text-white/85">
            Want to see how it works?{" "}
            <button type="button" onClick={() => { setRef("PC-SAMPLE"); look("PC-SAMPLE"); }} className="font-semibold text-[#F0C88A] underline underline-offset-2">Try a sample case</button>
          </p>
        </div>

        <div className="lg:col-span-7" aria-live="polite">
          <AnimatePresence mode="wait">
            {result === null && (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex h-full min-h-56 items-center justify-center rounded-[2rem] border border-dashed border-white/20 p-8 text-center text-white/85">
                Your case progress will appear here.
              </motion.div>
            )}
            {result === "none" && (
              <motion.div key="none" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-[2rem] border border-[#B52026]/50 bg-[#B52026]/15 p-8">
                <p className="text-lg font-bold">We couldn’t find that reference.</p>
                <p className="mt-1 text-white/85">Check it matches the one in your confirmation, including the dashes. Still stuck? Call {headOffice.phone}.</p>
              </motion.div>
            )}
            {result && result !== "none" && (
              <motion.div key={result.ref} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease }} className="rounded-[2rem] border border-white/15 bg-white/[0.07] p-7 backdrop-blur sm:p-9">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xl font-bold text-[#F0C88A]">{result.ref}</p>
                    <p className="text-sm text-white/85">{result.topic} · opened {fmt(result.date)}</p>
                  </div>
                  {result.sample && <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">Sample</span>}
                </div>
                <ol className="mt-8 space-y-0">
                  {STAGES.map((s, i) => {
                    const state = i < result.stage ? "done" : i === result.stage ? "now" : "next";
                    return (
                      <li key={s} className="relative flex gap-4 pb-7 last:pb-0">
                        {i < STAGES.length - 1 && (
                          <span aria-hidden="true" className="absolute left-[17px] top-9 h-[calc(100%-2.25rem)] w-0.5 bg-white/15">
                            <motion.span className="block w-full origin-top bg-[#F0C88A]" initial={{ height: 0 }} animate={{ height: i < result.stage ? "100%" : "0%" }} transition={{ duration: reduce ? 0 : 0.5, delay: 0.2 + i * 0.25 }} />
                          </span>
                        )}
                        <motion.span initial={{ scale: reduce ? 1 : 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1 + i * 0.2 }} className={cn("relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2", state === "done" ? "border-[#F0C88A] bg-[#F0C88A] text-[#105D1D]" : state === "now" ? "border-[#F0C88A] bg-[#3D403D] text-[#F0C88A]" : "border-white/20 text-white/85")}>
                          {state === "done" ? <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" /> : state === "now" ? <Clock className="h-4 w-4" aria-hidden="true" /> : <span className="text-xs font-bold">{i + 1}</span>}
                          {state === "now" && !reduce && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full border-2 border-[#F0C88A]/60 [animation-iteration-count:3]" />}
                        </motion.span>
                        <div className="pt-1.5">
                          <p className={cn("font-semibold", state === "next" && "text-white/85")}>{s}</p>
                          <p className="text-sm text-white/85">{state === "done" ? "Complete" : state === "now" ? "In progress" : "Not started"}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
                {result.sample && <p className="mt-6 text-xs text-white/85">This is example data. Real case statuses will come from PenCom’s case management system.</p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── Zonal offices ─────────────────────────── */

type Place = { id: string; title: string; city: string; address: string; phone?: string; confirm?: boolean; states: string[]; hq: boolean };

const places: Place[] = [
  { id: "hq", title: "Head office", city: "Abuja", address: headOffice.address, phone: headOffice.phone, states: ["FCT (Abuja)", "and anywhere in Nigeria"], hq: true },
  ...offices.map((o) => ({ id: o.id, title: `${o.zone} zonal office`, city: o.city, address: o.address, phone: o.phone, confirm: o.confirm, states: o.states, hq: false })),
];

/**
 * Offices as an accordion by zone (one open at a time), with the schematic map beside it from md up.
 * Choosing a state, a pin or a row opens that office; /connect#office-sw (or any office id) opens it from a link.
 */
export function Offices() {
  const [state, setState] = useState("");
  const [sel, setSel] = useState<string | null>("hq");
  const reduce = useReducedMotion();
  const { hash } = useLocation();

  useEffect(() => {
    if (!state) return;
    if (state.startsWith("FCT")) setSel("hq");
    else setSel(offices.find((o) => o.states.includes(state))?.id ?? "hq");
  }, [state]);

  useEffect(() => {
    const m = hash.match(/^#office-(\w+)$/);
    if (m && places.some((p) => p.id === m[1])) setSel(m[1]);
  }, [hash]);

  const pins = useMemo(() => [{ id: "hq", city: "Abuja", x: abuja.x, y: abuja.y, hq: true }, ...offices.map((o) => ({ id: o.id, city: o.city, x: o.x, y: o.y, hq: false }))], []);

  return (
    <section id="zonal-offices" aria-labelledby="offices-title" className="scroll-mt-[160px] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading
          id="offices-title"
          eyebrow="Visit us"
          title="Find your nearest office"
          highlight="nearest office"
          intro="Choose your state and we’ll open the office that serves it, or pick a zone from the list."
          action={
            <label className="w-full max-w-xs">
              <span className="text-sm font-semibold text-[#164D20]">I live in</span>
              <select value={state} onChange={(e) => setState(e.target.value)} className="mt-1.5 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 font-semibold shadow-sm focus:border-[#14892A] focus:outline-none focus:ring-4 focus:ring-[#14892A]/15">
                <option value="">Choose your state</option>
                {allStates.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
          }
        />

        <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 lg:grid-cols-12">
          {/* Map (a pointer shortcut; the list beside it holds the same choices) */}
          <motion.div {...reveal} className="relative hidden overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#E8F5E9] via-[#F4F7F2] to-white p-6 ring-1 ring-gray-200 md:block lg:col-span-7">
            <div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: "radial-gradient(rgba(20,137,42,0.16) 1.2px, transparent 1.2px)", backgroundSize: "18px 18px" }} />
            <div aria-hidden="true" className="absolute left-[12%] top-[10%] h-[80%] w-[76%] rounded-[45%_55%_48%_52%/52%_45%_55%_48%] bg-[#14892A]/[0.07] ring-1 ring-[#14892A]/10" />
            <ul className="relative mx-auto aspect-[1.25] w-full max-w-2xl lg:aspect-[0.95] xl:aspect-[1.1]" aria-label="Office locations">
              {pins.map((p) => {
                const on = sel === p.id;
                return (
                  <li key={p.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${8 + p.x * 0.84}%`, top: `${6 + p.y * 0.86}%` }}>
                    <button type="button" onClick={() => setSel(p.id)} aria-pressed={on} className="group relative flex flex-col items-center focus-visible:outline-none">
                      {on && !reduce && <span aria-hidden="true" className="absolute top-0 h-11 w-11 animate-ping rounded-full bg-[#14892A]/30 [animation-iteration-count:3]" />}
                      <motion.span animate={{ scale: on ? 1.15 : 1 }} className={cn("relative flex h-11 w-11 items-center justify-center rounded-full shadow-lg ring-4 transition group-focus-visible:outline group-focus-visible:outline-[3px] group-focus-visible:outline-[#FFD84D]", on ? "bg-[#14892A] text-white ring-white" : p.hq ? "bg-[#CA8D32] text-white ring-white/80" : "bg-white text-[#117F21] ring-[#14892A]/20 group-hover:bg-[#E8F5E9]")}>
                        {p.hq ? <Landmark className="h-5 w-5" aria-hidden="true" /> : <MapPin className="h-5 w-5" aria-hidden="true" />}
                      </motion.span>
                      <span className={cn("mt-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold shadow-sm", on ? "bg-[#3D403D] text-[#F0C88A]" : "bg-white text-[#164D20]")}>
                        {p.city}{p.hq && " (HQ)"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="relative mt-2 text-center text-xs text-gray-500">Schematic map. Pins show approximate locations.</p>
          </motion.div>

          {/* Accordion by zone */}
          <ul className="space-y-2.5 lg:col-span-5">
            {places.map((p) => {
              const open = sel === p.id;
              const served = p.states.includes(state);
              return (
                <li key={p.id} id={`office-${p.id}`} className={cn("scroll-mt-[180px] overflow-hidden rounded-3xl transition-colors duration-300", open ? "bg-[#3D403D] text-white shadow-[0_30px_60px_-34px_rgba(22,77,32,0.8)]" : "bg-white ring-1 ring-black/10 hover:ring-[#14892A]/35")}>
                  <h3>
                    <button
                      id={`office-${p.id}-btn`}
                      type="button"
                      aria-expanded={open}
                      aria-controls={`office-${p.id}-panel`}
                      onClick={() => setSel(open ? null : p.id)}
                      className={cn("flex min-h-16 w-full items-center gap-4 px-4 py-3 text-left sm:px-5 focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-[#FFD84D]")}
                    >
                      <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition", open ? "bg-[#F0C88A] text-[#1A1206]" : p.hq ? "bg-[#FFF2CC] text-[#7A5200]" : "bg-[#E8F5E9] text-[#117F21]")}>
                        {p.hq ? <Landmark className="h-5 w-5" aria-hidden="true" /> : <MapPin className="h-5 w-5" aria-hidden="true" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block text-xs font-bold uppercase tracking-[0.14em]", open ? "text-[#F0C88A]" : "text-[#117F21]")}>{p.title}</span>
                        <span className="block text-lg font-bold leading-snug">{p.city}</span>
                      </span>
                      {served && !open && <span className="rounded-full bg-[#FFF2CC] px-2.5 py-1 text-xs font-bold text-[#7A5200]">Your office</span>}
                      <ChevronDown className={cn("h-5 w-5 shrink-0 transition-transform duration-300", open ? "rotate-180 text-[#F0C88A]" : "text-gray-500")} aria-hidden="true" />
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        id={`office-${p.id}-panel`}
                        role="region"
                        aria-labelledby={`office-${p.id}-btn`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.3, ease }}
                      >
                        <div className="px-4 pb-5 sm:px-5 sm:pb-6">
                          <ul className="space-y-3 border-t border-white/10 pt-4">
                            <li className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#B9F0C2]" aria-hidden="true" /><span>{p.address}</span></li>
                            {p.phone && (
                              <li className="flex gap-3">
                                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#B9F0C2]" aria-hidden="true" />
                                <span>
                                  <a href={`tel:${p.phone.replace(/\s/g, "")}`} className="font-semibold underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]">{p.phone}</a>
                                  {p.confirm && <span className="ml-2 rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">To be confirmed</span>}
                                </span>
                              </li>
                            )}
                          </ul>
                          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-white/85">Serves</p>
                          <ul className="mt-2 flex flex-wrap gap-1.5">
                            {p.states.map((s) => (
                              <li key={s} className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", s === state ? "bg-[#F0C88A] text-[#105D1D]" : "bg-white/10 text-white/85")}>{s}</li>
                            ))}
                          </ul>
                          <a href={mapsUrl(p.address)} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#CA8D32] px-5 font-semibold text-[#1A1206] transition hover:bg-[#D69B45] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]">
                            <Navigation className="h-4 w-4" aria-hidden="true" /> Get directions
                            <span className="sr-only">(opens Google Maps in a new tab)</span>
                          </a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── News and media centre ─────────────────────────── */

const media = [
  { k: "Press releases", icon: Megaphone },
  { k: "Speeches", icon: Mic },
  { k: "Events", icon: Calendar },
  { k: "Photos", icon: ImageIcon, to: "/media#photos" },
  { k: "Videos", icon: Video, to: "/media#videos" },
  { k: "In the news", icon: Newspaper },
];

export function Newsroom() {
  const [lead, ...rest] = latestNews.slice(0, 4);
  return (
    <section id="news" aria-labelledby="news-title" className="scroll-mt-[160px] bg-[#F6F8F3] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading id="news-title" eyebrow="News and media" title="Newsroom" intro="Press releases, statements, speeches, events, photos and videos from the Commission." />

        <ul className="mt-8 flex flex-wrap gap-2" aria-label="Media centre sections">
          {media.map((m) => (
            <li key={m.k}>
              {"to" in m && m.to ? (
                <Link to={m.to} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#14892A]/40 bg-[#E8F5E9] px-4 text-sm font-semibold text-[#105D1D] transition hover:bg-[#14892A] hover:text-white">
                  <m.icon className="h-4 w-4" aria-hidden="true" /> {m.k} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : (
                <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700">
                  <m.icon className="h-4 w-4 text-[#117F21]" aria-hidden="true" /> {m.k}
                </span>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <motion.article {...reveal} className="lg:col-span-7">
            <Link to={newsPath(lead)} className="group relative block h-full min-h-[380px] overflow-hidden rounded-[2rem] bg-[#3D403D] text-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FFD84D]">
              <img src={lead.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-[1.2s] group-hover:scale-105" />
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#105D1D] via-[#105D1D]/50 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-7 sm:p-9">
                <span className="flex items-center gap-3 text-xs"><span className="rounded-full bg-[#CA8D32] px-2.5 py-1 font-bold uppercase tracking-wider text-[#1A1206]">{lead.category}</span><span className="text-white/85">{fmt(lead.date)}</span></span>
                <span className="mt-4 block text-2xl font-bold leading-tight sm:text-3xl">{lead.title}</span>
                <span className="mt-3 block max-w-xl text-white/90">{lead.excerpt}</span>
              </span>
            </Link>
          </motion.article>
          <div className="grid grid-cols-1 gap-5 lg:col-span-5">
            {rest.map((n, i) => (
              <motion.article key={n.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1, ease }}>
                <Link to={newsPath(n)} className="group flex h-full gap-4 rounded-3xl bg-white p-3 ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]">
                  <span className="relative block flex-none overflow-hidden rounded-2xl bg-gray-100" style={{ width: "clamp(7rem, 32%, 10rem)" }}>
                    <img src={n.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  </span>
                  <span className="py-2 pr-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#117F21]">{n.category} · <span className="font-normal normal-case text-gray-500">{fmt(n.date)}</span></span>
                    <span className="mt-1 block font-semibold leading-snug text-[#164D20] group-hover:text-[#117F21]">{n.title}</span>
                  </span>
                </Link>
              </motion.article>
            ))}
            <Spotlight color="rgba(240,200,138,0.2)" className="rounded-3xl bg-gradient-to-br from-[#105D1D] to-[#14892A] p-6 text-white">
              <p className="font-bold">Media enquiries</p>
              <p className="mt-1 text-sm text-white/90">Journalists can contact Corporate Communications at <a href={`mailto:${headOffice.email}`} className="font-semibold underline">{headOffice.email}</a>.</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {social.map((s) => (
                  <li key={s.name}><a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1 rounded-full bg-white/10 px-3 text-xs font-semibold hover:bg-white/20">{s.name}<ArrowRight className="h-3 w-3 -rotate-45" aria-hidden="true" /></a></li>
                ))}
              </ul>
            </Spotlight>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-gray-500">News items are placeholders until the newsroom is connected to the CMS.</p>
          <Link to="/news" className="group inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#3D403D] px-5 font-semibold text-white transition hover:bg-[#14892A] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FFD84D]">
            Open the newsroom
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
