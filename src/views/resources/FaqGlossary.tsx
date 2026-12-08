"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { Armchair, Briefcase, Building2, ChevronDown, HelpCircle, MessageCircle, RotateCcw, Search, Store, ThumbsDown, ThumbsUp, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocation } from "@/lib/router";
import { ease } from "@/views/about/primitives";
import { SectionHeading } from "./compat";
import { faqCats, faqs, glossary, type Faq } from "./data";
import { useI18n } from "@/i18n/context";

/* ─────────────────────────── FAQ ─────────────────────────── */

const catIcon: Record<string, LucideIcon> = { Contributors: Briefcase, Retirees: Armchair, Employers: Building2, "Self-employed": Store };
const slug = (c: string) => `faq-${c.toLowerCase().replace(/[^a-z]+/g, "-")}`;

/**
 * Questions as an accordion by group: one group open at first, each question opens in place. Searching shows the
 * matching questions from every group in one list. ?cat=Retirees and #faq-retirees open that group.
 */
export function FaqSection({ openQ, setOpenQ }: { openQ: string | null; setOpenQ: (q: string | null) => void }) {
  const { t, t: tr } = useI18n();
  const reduce = useReducedMotion();
  const [openCats, setOpenCats] = useState<string[]>([faqCats[0]]);
  const [q, setQ] = useState("");
  const [vote, setVote] = useState<Record<string, "up" | "down">>({});

  // ?cat=Retirees (links from the /services tabs) or #faq-retirees opens that group.
  const { search, hash } = useLocation();
  useEffect(() => {
    const c = new URLSearchParams(search).get("cat");
    const h = faqCats.find((x) => `#${slug(x)}` === hash);
    const pick = c && faqCats.includes(c) ? c : h;
    if (pick) setOpenCats([pick]);
  }, [search, hash]);

  // When opened from search, open its group.
  useEffect(() => {
    if (!openQ) return;
    const f = faqs.find((x) => x.q === openQ);
    if (f) setOpenCats((o) => (o.includes(f.cat) ? o : [...o, f.cat]));
    setQ("");
  }, [openQ]);

  const term = q.trim().toLowerCase();
  const list = useMemo(() => {
    if (!term) return faqs;
    // Search the English and the translated wording, so readers can type in their own language.
    const has = (s: string) => s.toLowerCase().includes(term) || tr(s).toLowerCase().includes(term);
    return faqs.filter((f) => has(f.q) || has(f.a));
  }, [term, tr]);

  const toggleCat = (c: string) => setOpenCats((o) => (o.includes(c) ? o.filter((x) => x !== c) : [...o, c]));

  const item = (f: Faq, showCat: boolean) => {
    const isOpen = openQ === f.q;
    const id = `faq-${faqs.indexOf(f)}`;
    return (
      <li key={f.q} className={cn("overflow-hidden rounded-2xl border bg-white transition-colors", isOpen ? "border-[#14892A]/40 shadow-[0_20px_40px_-28px_rgba(16,93,29,0.6)]" : "border-gray-200 hover:border-[#14892A]/30")}>
        <h4>
          <button id={`${id}-btn`} type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpenQ(isOpen ? null : f.q)} className="flex min-h-14 w-full items-center gap-4 px-4 py-3.5 text-left font-semibold text-[#164D20] sm:px-5 focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-[#FFD84D]">
            {showCat && <span className="hidden rounded-md bg-[#F4F7F2] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#117F21] sm:inline">{f.cat}</span>}
            <span className="flex-1">{f.q}</span>
            <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition", isOpen ? "rotate-180 bg-[#14892A] text-white" : "bg-gray-100 text-gray-500")}>
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
        </h4>
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div id={id} role="region" aria-labelledby={`${id}-btn`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.3, ease }}>
              <div className="px-4 pb-5 sm:px-5">
                <p className="leading-relaxed text-gray-700">{f.a}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-gray-500">
                  <span>Was this helpful?</span>
                  {(["up", "down"] as const).map((v) => {
                    const I = v === "up" ? ThumbsUp : ThumbsDown;
                    return (
                      <button key={v} type="button" aria-pressed={vote[f.q] === v} aria-label={v === "up" ? "Yes" : "No"} onClick={() => setVote((x) => ({ ...x, [f.q]: v }))} className={cn("flex h-10 w-10 items-center justify-center rounded-full border transition focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]", vote[f.q] === v ? "border-[#14892A] bg-[#14892A] text-white" : "border-gray-200 hover:border-[#14892A] hover:text-[#117F21]")}>
                        <I className="h-4 w-4" aria-hidden="true" />
                      </button>
                    );
                  })}
                  <span aria-live="polite" className="text-[#117F21]">{vote[f.q] ? "Thanks for your feedback." : ""}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </li>
    );
  };

  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-[160px] bg-[#F6F8F3] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-[180px]">
              <SectionHeading stacked id="faq-title" eyebrow="Frequently asked" title="Answers in plain language" highlight="plain language" intro="Short answers to the questions we hear most. Choose a group or search." />
              <div className="mt-8 hidden rounded-3xl bg-gradient-to-br from-[#105D1D] to-[#14892A] p-6 text-white lg:block">
                <MessageCircle className="h-8 w-8 text-[#F0C88A]" aria-hidden="true" />
                <p className="mt-3 font-bold">Still have a question?</p>
                <p className="mt-1 text-sm text-white/90">PenCom Assistant answers from our published guidance.</p>
                <button type="button" onClick={() => document.getElementById("chat-trigger")?.click()} className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#CA8D32] px-4 text-sm font-semibold text-[#1A1206] hover:bg-[#D69B45] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]">
                  Ask PenCom Assistant
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <label className="flex items-center gap-2 rounded-2xl bg-white px-4 shadow-sm ring-1 ring-gray-200 focus-within:ring-2 focus-within:ring-[#14892A]/40">
              <Search className="h-5 w-5 text-gray-500" aria-hidden="true" />
              <span className="sr-only">Search questions</span>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions" className="min-h-14 w-full bg-transparent focus:outline-none" />
            </label>
            <p className="sr-only" aria-live="polite">{term ? t("{n} questions shown", { n: list.length }) : ""}</p>

            {term ? (
              <>
                <p className="mt-5 px-1 text-sm font-semibold text-gray-600">{t("{n} questions shown", { n: list.length })}</p>
                <ul className="mt-3 space-y-3">{list.map((f) => item(f, true))}</ul>
                {list.length === 0 && <p className="mt-3 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600">No questions match. Try another word, or ask PenCom Assistant.</p>}
              </>
            ) : (
              <ul className="mt-5 space-y-3">
                {faqCats.map((c) => {
                  const open = openCats.includes(c);
                  const qs = faqs.filter((f) => f.cat === c);
                  const Icon = catIcon[c] ?? HelpCircle;
                  return (
                    <li key={c} id={slug(c)} className={cn("scroll-mt-[180px] rounded-3xl transition-colors duration-300", open ? "bg-white p-2 ring-1 ring-[#14892A]/25 shadow-[0_28px_50px_-36px_rgba(16,93,29,0.7)] sm:p-3" : "bg-white ring-1 ring-black/10 hover:ring-[#14892A]/35")}>
                      <h3>
                        <button
                          id={`${slug(c)}-btn`}
                          type="button"
                          aria-expanded={open}
                          aria-controls={`${slug(c)}-panel`}
                          onClick={() => toggleCat(c)}
                          className={cn("group flex min-h-16 w-full items-center gap-4 rounded-2xl text-left focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]", open ? "px-2 py-2" : "px-4 py-3 sm:px-5")}
                        >
                          <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition duration-300", open ? "bg-[#3D403D] text-[#F0C88A]" : "bg-[#E8F5E9] text-[#117F21] group-hover:bg-[#14892A] group-hover:text-white")}>
                            <Icon className="h-6 w-6" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-lg font-bold leading-snug text-[#164D20]">{c}</span>
                            <span className="block text-sm text-gray-600">{t("{n} questions", { n: qs.length })}</span>
                          </span>
                          <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition duration-300", open ? "rotate-180 bg-[#14892A] text-white" : "bg-gray-100 text-gray-500")}>
                            <ChevronDown className="h-5 w-5" aria-hidden="true" />
                          </span>
                        </button>
                      </h3>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div id={`${slug(c)}-panel`} role="region" aria-labelledby={`${slug(c)}-btn`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.35, ease }} className="overflow-hidden">
                            <ul className="space-y-2 px-0 pb-1 pt-2">{qs.map((f) => item(f, false))}</ul>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-4 rounded-3xl bg-gradient-to-br from-[#105D1D] to-[#14892A] p-5 text-white lg:hidden">
              <MessageCircle className="h-7 w-7 shrink-0 text-[#F0C88A]" aria-hidden="true" />
              <p className="min-w-0 flex-1 font-bold">Still have a question?</p>
              <button type="button" onClick={() => document.getElementById("chat-trigger")?.click()} className="inline-flex min-h-11 items-center rounded-xl bg-[#CA8D32] px-4 text-sm font-semibold text-[#1A1206] hover:bg-[#D69B45] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]">
                Ask PenCom Assistant
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── Glossary: flip cards ─────────────────────────── */

export function Glossary({ focusTerm }: { focusTerm: string | null }) {
  const { t } = useI18n();
  const [letter, setLetter] = useState("All");
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const reduce = useReducedMotion();
  const letters = Array.from(new Set(glossary.map((g) => g.term[0].toUpperCase()))).sort();
  const [more, setMore] = useState(false);
  const list = glossary.filter((g) => letter === "All" || g.term[0].toUpperCase() === letter);
  // "All" starts with two rows of cards; a letter, a search hit or "Show all" shows the rest.
  const shown = more || letter !== "All" ? list : list.slice(0, 8);

  useEffect(() => {
    if (focusTerm) {
      setMore(true);
      setLetter("All");
      setFlipped((f) => ({ ...f, [focusTerm]: true }));
    }
  }, [focusTerm]);

  return (
    <section id="glossary" aria-labelledby="glossary-title" className="scroll-mt-[160px] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4">
        <SectionHeading
          id="glossary-title"
          eyebrow="Glossary"
          title="Pension words, explained"
          highlight="explained"
          intro="Tap a card to see what a term means. Letters with no terms are greyed out."
          action={
            <button type="button" onClick={() => setFlipped(Object.fromEntries(list.map((g) => [g.term, !Object.values(flipped).some(Boolean)])))} className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-white ring-1 ring-black/10 px-4 text-sm font-semibold text-gray-700 hover:ring-[#14892A] hover:text-[#117F21]">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> {Object.values(flipped).some(Boolean) ? "Show terms" : "Show all meanings"}
          </button>
          }
        />

        <nav aria-label="Glossary letters" className="mt-8 flex flex-wrap gap-1.5">
          {["All", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")].map((l) => {
            const has = l === "All" || letters.includes(l);
            return (
              <button key={l} type="button" disabled={!has} aria-pressed={letter === l} onClick={() => setLetter(l)} className={cn("flex h-10 min-w-10 items-center justify-center rounded-xl px-2 font-mono text-sm font-semibold transition focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]", letter === l ? "bg-[#3D403D] text-[#F0C88A]" : has ? "bg-[#F4F7F2] text-[#164D20] hover:bg-[#E8F5E9]" : "text-gray-300")}>
                {l}
              </button>
            );
          })}
        </nav>

        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((g) => {
              const on = !!flipped[g.term];
              return (
                <motion.li key={g.term} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.3, ease }} className="h-48 [perspective:1000px]">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setFlipped((f) => ({ ...f, [g.term]: !f[g.term] }))}
                    className="relative h-full w-full rounded-3xl text-left focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FFD84D]"
                  >
                    <motion.span aria-hidden="true" className="absolute inset-0 block [transform-style:preserve-3d]" animate={{ rotateY: on && !reduce ? 180 : 0 }} transition={{ duration: 0.6, ease }}>
                      {/* Front */}
                      <span className={cn("absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl ring-1 ring-black/10 bg-white p-5 [backface-visibility:hidden]", reduce && on && "invisible")}>
                        <span aria-hidden="true" className="absolute -right-4 -top-6 select-none text-8xl font-black text-[#117F21]/[0.06]">{g.term[0]}</span>
                        <span className="relative text-2xl font-black tracking-tight text-[#164D20]">{g.term}</span>
                        <span className="relative">
                          {g.full && <span className="block text-sm text-gray-600">{g.full}</span>}
                          <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#117F21]"><RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> What it means</span>
                        </span>
                      </span>
                      {/* Back */}
                      <span className={cn("absolute inset-0 flex flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-[#105D1D] to-[#14892A] p-5 text-white [backface-visibility:hidden] [transform:rotateY(180deg)]", reduce && "[transform:none]", reduce && !on && "invisible")}>
                        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#F0C88A]">{g.term}</span>
                        <span className="mt-2 text-[0.95rem] leading-relaxed">{g.def}</span>
                      </span>
                    </motion.span>
                    <span className="sr-only">{on ? `${g.term}: ${t(g.def)}` : `${g.term}${g.full ? `, ${g.full}` : ""}. ${t("Show meaning")}`}</span>
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {shown.length < list.length && (
          <div className="mt-6 flex justify-center">
            <button type="button" onClick={() => setMore(true)} className="group inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#3D403D] px-6 font-semibold text-white transition hover:bg-[#14892A] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FFD84D]">
              {t("Show all {n} terms", { n: list.length })}
              <ChevronDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
