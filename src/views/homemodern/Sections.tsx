"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Link, useLocation } from "@/lib/router";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import {
  AlertTriangle, ArrowRight, ArrowUpRight, BadgeCheck, Banknote, BookOpen, Building2, Calculator, CalendarDays, ChevronDown, ExternalLink,
  Heart, Info, Mail, MessageCircle, MessageSquareWarning, Phone, Play, RefreshCw, Scale, ShieldAlert, UserSearch, type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/i18n/context";
import { levelName, openUpdates, siteNotices, type NoticeLevel } from "@/lib/alerts";
import { cn } from "@/lib/utils";
import { CountUp } from "@/views/about/primitives";
import { headOffice } from "@/views/connect/data";
import { externalPortals, faqs, figures } from "@/views/home/data";
import { openChat } from "@/views/home/SiteSearch";
import { officialVideos, thumb } from "@/views/media/data";
import { news, newsPath } from "@/views/news/data";
import { library } from "@/views/regulations/library";
import Headline from "./Headline";

const ease = [0.22, 1, 0.36, 1] as const;
const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FFD84D]";
const fmt = (d: string, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) => new Date(d).toLocaleDateString("en-GB", o);

function Rise({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div initial={{ opacity: 0, y: reduce ? 0 : 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay, ease }} className={className}>
      {children}
    </motion.div>
  );
}

const linkBtn = cn("group inline-flex min-h-11 items-center gap-2 rounded-full bg-[#3D403D] px-5 text-sm font-semibold text-white transition hover:bg-[#14892A]", focus);

/* ─────────────────────────── 01 Alerts and latest circulars ─────────────────────────── */

const alertIcon: Record<NoticeLevel, LucideIcon> = { urgent: ShieldAlert, important: AlertTriangle, notice: Info };
/** Level is written as text and set apart by the chip's fill, never by colour alone. */
const alertChip: Record<NoticeLevel, string> = {
  urgent: "bg-white text-[#9D2B1F]",
  important: "bg-white/15 text-white ring-1 ring-white/40",
  notice: "text-white ring-1 ring-white/40",
};

/**
 * One split row right after the hero (pencom-design2 model): a red "Important alerts" card beside "Latest circulars".
 * Alerts come from `siteNotices` (the same list as the updates strip and drawer); circulars from the regulations
 * library, newest first. Stacks on phones with alerts first. Keeps both old anchors, #alerts and #circulars.
 */
export function AlertsCirculars() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const alerts = siteNotices.filter((n) => n.level !== "notice").slice(0, 4);
  const latest = library.filter((d) => d.type === "Circular").sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  return (
    <div className="px-4 pb-14 sm:pb-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 lg:grid-cols-12">
        <section id="alerts" aria-labelledby="alerts-title" className="scroll-mt-32 lg:col-span-5">
          <Rise className="relative isolate flex h-full flex-col overflow-hidden rounded-3xl bg-[#9D2B1F] p-6 text-white shadow-[0_40px_80px_-45px_rgba(157,43,31,0.9)] sm:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
              <motion.div
                className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#E0574A]/40 blur-3xl"
                animate={reduce ? undefined : { scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
              />
              <div className="absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-black/20 blur-3xl" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.08)_1px,transparent_0)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
            </div>
            <p className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.22em] text-white/90">
              <span className="relative inline-flex h-2 w-2" aria-hidden="true">
                <span className="absolute inset-0 rounded-full bg-white opacity-75 motion-safe:animate-ping" />
                <span className="relative h-2 w-2 rounded-full bg-white" />
              </span>
              {t("Stay safe")}
            </p>
            <h2 id="alerts-title" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{t("Important alerts")}</h2>
            <p className="mt-2 text-white/85">{t("Deadlines and changes that may affect you.")}</p>
            <ul className="mt-5 flex-1 divide-y divide-white/15 border-y border-white/15">
              {alerts.map((n) => {
                const I = alertIcon[n.level];
                return (
                  <li key={n.id}>
                    <Link to={n.href} className={cn("group -mx-3 flex gap-4 rounded-2xl px-3 py-4 transition hover:bg-white/10", focus)}>
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                        <I className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold uppercase tracking-[0.12em]">
                          <span className={cn("rounded-full px-2 py-0.5", alertChip[n.level])}>{t(levelName[n.level])}</span>
                          <span className="text-white/90">
                            {t(n.label)}
                            {n.date && <> · <time dateTime={n.date}>{fmt(n.date, { day: "numeric", month: "short", year: "numeric" })}</time></>}
                          </span>
                        </span>
                        <span className="mt-1.5 block font-semibold leading-snug underline-offset-4 group-hover:underline">{t(n.text)}</span>
                        {n.detail && <span className="mt-1 hidden text-sm leading-relaxed text-white/85 sm:block">{t(n.detail)}</span>}
                      </span>
                      <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-white/85 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              onClick={openUpdates}
              className={cn("mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[#9D2B1F] transition hover:bg-[#FFE7E3]", focus)}
            >
              {t("All updates")} ({siteNotices.length})
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </Rise>
        </section>

        <section id="circulars" aria-labelledby="circulars-title" className="scroll-mt-32 lg:col-span-7">
          <Rise delay={0.08} className="flex h-full flex-col rounded-3xl bg-white p-6 ring-1 ring-black/10 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-[#105D1D]">
                  <span className="font-mono text-sm tracking-normal text-[#8A6100]">02</span>
                  <span aria-hidden="true" className="h-[2px] w-10 rounded-full bg-[#14892A]/50" />
                  {t("Regulatory updates")}
                </p>
                <h2 id="circulars-title" className="mt-3 text-3xl font-bold tracking-tight text-[#1C4226] sm:text-4xl">
                  {t("Latest circulars")}
                </h2>
              </div>
              <Link to="/regulations?type=Circular#library" className={cn("inline-flex min-h-11 items-center gap-1.5 font-semibold text-[#117F21] hover:underline", focus)}>
                {t("All circulars")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ol className="mt-5 flex-1 divide-y divide-gray-100 border-y border-gray-100">
              {latest.map((d) => (
                <li key={d.id}>
                  <Link to={`/regulations/doc/${d.id}`} className={cn("group -mx-3 flex items-start gap-4 rounded-2xl px-3 py-4 transition hover:bg-[#F6F8F3] sm:gap-5", focus)}>
                    <span className="flex w-14 shrink-0 flex-col items-center rounded-2xl bg-[#3D403D] py-2 text-white transition group-hover:bg-[#105D1D]" aria-hidden="true">
                      <span className="text-xl font-bold leading-none">{new Date(d.date).getDate()}</span>
                      <span className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-[#F0C88A]">{fmt(d.date, { month: "short" })}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span className="text-gray-600"><time dateTime={d.date}>{fmt(d.date)}</time></span>
                        {d.appliesTo.slice(0, 2).map((x) => (
                          <span key={x} className="rounded-full bg-gray-100 px-2.5 py-0.5 text-gray-600">{x}</span>
                        ))}
                      </span>
                      <span className="mt-1.5 block font-semibold leading-snug text-[#1C4226] group-hover:text-[#117F21]">{d.title}</span>
                    </span>
                    <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-gray-500 transition group-hover:translate-x-1 group-hover:text-[#117F21]" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to="/regulations#library" className={cn("inline-flex min-h-11 items-center gap-2 rounded-full bg-[#3D403D] px-5 text-sm font-semibold text-white transition hover:bg-[#14892A]", focus)}>
                <BookOpen className="h-4 w-4 text-[#F0C88A]" aria-hidden="true" />
                {t("Open the library")}
              </Link>
              <Link to="/regulations/pension-reform-act" className={cn("group inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-[#1C4226] ring-1 ring-black/10 transition hover:ring-[#14892A]", focus)}>
                <Scale className="h-4 w-4 text-[#105D1D]" aria-hidden="true" />
                {/* Own span: the Act's title stays English (marked lang="en" by the translator), the suffix does not. */}
                <span>Pension Reform Act 2014</span>
                <span className="sr-only">: {t("Read the full Act online")}</span>
              </Link>
            </div>
          </Rise>
        </section>
      </div>
    </div>
  );
}

/* ─────────────────────────── 01 Do it online ─────────────────────────── */

const portalIcons: Record<string, LucideIcon> = { ExternalLink, Heart, RefreshCw, Banknote };

/** `photo`: free-licence photo of Nigerians (Pexels), shown on the two wide tiles from `lg`; replace before launch (CREDITS.md). */
type Tile = { icon: LucideIcon; title: string; body: string; tag: string; links: { label: string; to: string }[]; photo?: { base: string; alt: string; position?: string } };

/** The core e-services PenCom review asked to see first. Each goes to the page that does the job; none invents a portal. */
const tiles: Tile[] = [
  { icon: MessageSquareWarning, title: "Make a complaint", body: "About your PFA, your employer or PenCom. We aim to resolve within 14 working days.", tag: "Online form", links: [{ label: "Start a complaint", to: "/connect#complaint" }], photo: { base: "/images/site/tailor-workshop", alt: "A smiling tailor at his sewing machine, with Ankara fabrics behind him", position: "50% 35%" } },
  { icon: UserSearch, title: "RSA enquiries", body: "Ask about your Retirement Savings Account, or find the PFA that holds it.", tag: "Ask or look up", links: [{ label: "Ask a question", to: "/connect#contact" }, { label: "Find your PFA", to: "/operators#pfas" }], photo: { base: "/images/site/family-portrait", alt: "A Nigerian family in matching attire: a father holding a newborn, a mother and a little girl", position: "50% 30%" } },
  { icon: BadgeCheck, title: "Pension Clearance Certificate", body: "What employers need, how to apply and how long it takes.", tag: "For employers", links: [{ label: "Get a PCC", to: "/services#pcc" }] },
  { icon: Building2, title: "Operator directory", body: "Every licensed PFA and PFC, with addresses, phone numbers and websites.", tag: "Directory", links: [{ label: "Open the directory", to: "/operators#pfas" }] },
  { icon: Calculator, title: "Pension calculator", body: "See roughly what your savings could grow to by the time you retire.", tag: "Estimate", links: [{ label: "Try the calculator", to: "/services#calculator" }] },
];

export function OnlineTasks() {
  const { t } = useI18n();
  return (
    <section id="online" aria-labelledby="online-title" className="scroll-mt-32 px-4 pb-14 pt-20 sm:pb-16 sm:pt-24">
      <div className="mx-auto max-w-7xl">
        <Headline
          id="online-title"
          n="01"
          kicker="Do it online"
          title="Start the most used services here"
          mark="most used services"
          intro="Complaints, RSA questions, clearance certificates and the operator directory, one step away."
          action={
            <Link to="/services" className={cn("inline-flex min-h-11 items-center gap-1.5 font-semibold text-[#117F21] hover:underline", focus)}>
              {t("All services")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {tiles.map((tile, i) => {
            const I = tile.icon;
            const single = tile.links.length === 1;
            return (
              <li key={tile.title} className={i < 2 ? "lg:col-span-3" : i === tiles.length - 1 ? "sm:col-span-2 lg:col-span-2" : "lg:col-span-2"}>
                <Rise delay={i * 0.05} className="h-full">
                  <div className={cn("group relative flex h-full gap-4 overflow-hidden rounded-3xl bg-white p-5 ring-1 ring-black/10 transition duration-300 focus-within:ring-[#14892A] hover:-translate-y-1 hover:shadow-[0_28px_50px_-30px_rgba(16,93,29,0.6)] hover:ring-[#14892A]/40 sm:flex-col sm:gap-0 sm:p-6", tile.photo && "lg:pr-[44%]")}>
                    {tile.photo && (
                      <span className="absolute inset-y-0 right-0 hidden w-[40%] overflow-hidden lg:block">
                        <img
                          src={`${tile.photo.base}-480.webp`}
                          srcSet={`${tile.photo.base}-480.webp 480w, ${tile.photo.base}-960.webp 960w`}
                          sizes="(min-width: 1024px) 260px, 1px"
                          alt={t(tile.photo.alt)}
                          loading="lazy"
                          decoding="async"
                          style={tile.photo.position ? { objectPosition: tile.photo.position } : undefined}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white to-transparent" />
                      </span>
                    )}
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 z-10 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#14892A] to-[#CA8D32] transition-transform duration-500 group-hover:scale-x-100" />
                    <span className="flex shrink-0 items-start justify-between gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF6EE] text-[#105D1D] transition group-hover:bg-[#3D403D] group-hover:text-[#F0C88A] sm:h-14 sm:w-14">
                        <I className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
                      </span>
                      <span className="hidden rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600 sm:inline-flex">{t(tile.tag)}</span>
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col">
                    <h3 className="text-lg font-bold text-[#1C4226] sm:mt-5 sm:text-xl">{t(tile.title)}</h3>
                    <p className="mt-1 flex-1 text-[0.95rem] text-gray-600 sm:mt-1.5 sm:text-base">{t(tile.body)}</p>
                    <div className="mt-2 flex flex-wrap gap-2 sm:mt-5">
                      {tile.links.map((l, j) =>
                        single ? (
                          <Link key={l.to} to={l.to} className={cn("inline-flex min-h-11 items-center gap-2 font-semibold text-[#117F21] after:absolute after:inset-0 after:content-['']", focus)}>
                            {t(l.label)}
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                          </Link>
                        ) : (
                          <Link
                            key={l.to}
                            to={l.to}
                            className={cn(
                              "relative z-10 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition",
                              j === 0 ? "bg-[#3D403D] text-white hover:bg-[#14892A]" : "text-[#1C4226] ring-1 ring-black/10 hover:ring-[#14892A]",
                              focus,
                            )}
                          >
                            {t(l.label)}
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        ),
                      )}
                    </div>
                    </div>
                  </div>
                </Rise>
              </li>
            );
          })}
          <li className="sm:col-span-2 lg:col-span-6">
            <Rise delay={tiles.length * 0.05}>
              <div className="relative isolate grid grid-cols-1 gap-5 overflow-hidden rounded-3xl bg-[#164D20] p-6 text-white lg:grid-cols-12 lg:items-center lg:gap-8 lg:p-7">
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(202,141,50,0.3),transparent_55%)]" />
                <div className="lg:col-span-3">
                  <h3 className="text-xl font-bold">{t("Other e-services")}</h3>
                  <p className="mt-1 text-sm text-white/85">{t("These run on their own websites and open in a new tab.")}</p>
                  <Link to="/services#portals" className={cn("mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#FFE7A8] hover:underline", focus)}>
                    {t("Not sure which one? Compare the portals")}
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4">
                  {externalPortals.map((p) => {
                    const PI = portalIcons[p.icon] ?? ExternalLink;
                    return (
                      <li key={p.name}>
                        <a href={p.url} target="_blank" rel="noopener noreferrer" className={cn("group/p flex h-full items-start gap-3 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-white/[0.12]", focus)}>
                          <PI className="mt-0.5 h-5 w-5 shrink-0 text-[#F0C88A]" aria-hidden="true" />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2 font-semibold">
                              {p.name}
                              <ArrowUpRight className="h-4 w-4 shrink-0 transition group-hover/p:-translate-y-0.5" aria-hidden="true" />
                            </span>
                            <span className="mt-0.5 block text-sm text-white/85">{t(p.description)}</span>
                          </span>
                          <span className="sr-only">{t("(opens in a new tab)")}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Rise>
          </li>
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────────────── 04 News and events ─────────────────────────── */

type NewsTab = "news" | "events";

/** News and events in two tabs (less scrolling). A #events link opens the Events tab. */
export function NewsEvents() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const { hash } = useLocation();
  const [tab, setTab] = useState<NewsTab>("news");
  const refs = useRef<Record<NewsTab, HTMLButtonElement | null>>({ news: null, events: null });
  useEffect(() => {
    if (hash === "#events") setTab("events");
  }, [hash]);

  const stories = news.filter((a) => a.category !== "Event");
  const events = news.filter((a) => a.category === "Event");
  const [lead, ...rest] = stories.slice(0, 3);
  const tabs: { id: NewsTab; label: string; count: number }[] = [
    { id: "news", label: "Latest news", count: stories.length },
    { id: "events", label: "Events", count: events.length },
  ];
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next: NewsTab = tab === "news" ? "events" : "news";
    setTab(next);
    refs.current[next]?.focus();
  };

  return (
    <section id="news" aria-labelledby="news-title" className="scroll-mt-32 bg-white px-4 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl">
        <Headline
          id="news-title"
          n="03"
          kicker="News and events"
          title="What’s happening at PenCom"
          mark="PenCom"
          action={
            <Link to="/news" className={linkBtn}>
              {t("All news")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          }
        />
        <div role="tablist" aria-label={t("News and events")} className="mt-8 inline-flex rounded-full bg-[#F6F8F3] p-1 ring-1 ring-black/10">
          {tabs.map((x) => {
            const on = tab === x.id;
            return (
              <button
                key={x.id}
                ref={(el) => void (refs.current[x.id] = el)}
                id={`news-tab-${x.id}`}
                role="tab"
                type="button"
                aria-selected={on}
                aria-controls={`news-panel-${x.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setTab(x.id)}
                onKeyDown={onKey}
                className={cn("relative isolate inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors", on ? "text-white" : "text-[#1C4226] hover:text-[#117F21]", focus)}
              >
                {on && <motion.span layoutId="news-pill" className="absolute inset-0 -z-10 rounded-full bg-[#3D403D]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                {x.id === "events" && <CalendarDays className="h-4 w-4" aria-hidden="true" />}
                {t(x.label)}
                <span className={cn("rounded-full px-2 text-xs", on ? "bg-white/15" : "bg-white text-gray-600 ring-1 ring-black/10")}>{x.count}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {tab === "news" ? (
            <motion.div
              key="news"
              id="news-panel-news"
              role="tabpanel"
              aria-labelledby="news-tab-news"
              initial={{ opacity: 0, y: reduce ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -6 }}
              transition={{ duration: 0.25 }}
              className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <Link to={newsPath(lead)} className={cn("group relative block h-full min-h-[20rem] overflow-hidden rounded-3xl sm:min-h-[22rem]", focus)}>
                  <img src={lead.image} alt={t(lead.imageAlt)} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <span className="absolute inset-x-4 bottom-4 block rounded-2xl bg-white/95 p-5 shadow-lg backdrop-blur sm:p-6">
                    <span className="text-sm font-semibold text-[#117F21]">
                      {lead.category} · {fmt(lead.date)}
                    </span>
                    <span className="mt-1.5 block text-xl font-bold leading-snug text-[#1C4226] sm:text-2xl">{lead.title}</span>
                    <span className="mt-2 line-clamp-2 hidden text-gray-600 sm:block">{lead.excerpt}</span>
                  </span>
                </Link>
              </div>
              <ul className="flex flex-col gap-5 lg:col-span-5">
                {rest.map((a) => (
                  <li key={a.id} className="flex-1">
                    <Link to={newsPath(a)} className={cn("group flex h-full gap-4 overflow-hidden rounded-3xl bg-[#F6F8F3] p-3 ring-1 ring-black/5 transition hover:ring-[#14892A]", focus)}>
                      <span className="relative block w-28 shrink-0 overflow-hidden rounded-2xl sm:w-40">
                        <img src={a.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                      </span>
                      <span className="flex min-w-0 flex-col justify-center py-2 pr-2">
                        <span className="text-sm font-semibold text-[#117F21]">{fmt(a.date)}</span>
                        <span className="mt-1 font-bold leading-snug text-[#1C4226] group-hover:text-[#117F21]">{a.title}</span>
                        <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#105D1D]">
                          {t("Read more")}
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ) : (
            <motion.div
              key="events"
              id="news-panel-events"
              role="tabpanel"
              aria-labelledby="news-tab-events"
              initial={{ opacity: 0, y: reduce ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -6 }}
              transition={{ duration: 0.25 }}
              className="mt-6"
            >
              {events.length ? (
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {events.slice(0, 3).map((a) => (
                    <li key={a.id}>
                      <Link to={newsPath(a)} className={cn("group flex h-full flex-col rounded-3xl bg-[#F6F8F3] p-5 ring-1 ring-black/5 transition hover:ring-[#14892A]", focus)}>
                        <span className="text-sm font-semibold text-[#117F21]"><time dateTime={a.date}>{fmt(a.date)}</time></span>
                        <span className="mt-1 font-bold leading-snug text-[#1C4226] group-hover:text-[#117F21]">{a.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-start gap-4 rounded-3xl bg-[#F6F8F3] p-6 ring-1 ring-black/5 sm:flex-row sm:items-center sm:p-8">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-[#105D1D] ring-1 ring-black/10">
                    <CalendarDays className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-lg font-bold text-[#1C4226]">{t("No upcoming events are listed yet")}</span>
                    <span className="mt-1 block text-gray-600">{t("When PenCom announces a public event, it will appear here with its date and place.")}</span>
                  </span>
                  <Link to="/media" className={linkBtn}>
                    {t("See photos and videos")}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        <VideoFeature />
      </div>
    </section>
  );
}

/**
 * "PenCom at Work" (pencom-design2 model), closing section 03: one large player beside a short intro. The video is
 * PenCom's own explainer from pencom.gov.ng/category/news-events/videos/. The YouTube player loads only after a click
 * (light on the network, no third-party cookies until then); the poster is YouTube's own thumbnail.
 */
function VideoFeature() {
  const { t, lang } = useI18n();
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const v = officialVideos.find((x) => x.id === "DkkrlqKNgvc")!;
  const T = t("PenCom at Work");
  const M = t("at Work");
  const at = T.toLowerCase().indexOf(M.toLowerCase());
  const [before, hl, after] = at >= 0 ? [T.slice(0, at), T.slice(at, at + M.length), T.slice(at + M.length)] : [T, "", ""];

  return (
    <Rise className="mt-12 grid grid-cols-1 overflow-hidden rounded-3xl bg-[#F6F8F3] ring-1 ring-black/5 lg:grid-cols-12">
      <div className="relative aspect-video bg-black lg:col-span-7 lg:aspect-auto lg:min-h-[24rem]">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1`}
            title={v.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`${t("Play video")}: ${v.title}`} className={cn("group absolute inset-0 text-left", focus)}>
            {/* Photo and shade grow together on hover. */}
            <span aria-hidden="true" className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.06] group-focus-visible:scale-[1.06]">
              <img src={thumb(v.id)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
            </span>
            <span aria-hidden="true" className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center">
              {!reduce && <span className="absolute inset-0 animate-ping rounded-full bg-white/30 [animation-iteration-count:3]" />}
              <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[#FFD84D] text-[#1C4226] shadow-2xl transition group-hover:scale-110">
                <Play className="ml-1 h-8 w-8 fill-current" />
              </span>
            </span>
            <span className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
              <span className="text-sm font-semibold text-white/85">PenCom · {fmt(v.date, { month: "long", year: "numeric" })}</span>
              <span className="mt-1 block text-lg font-bold leading-snug sm:text-2xl">{v.title}</span>
            </span>
          </button>
        )}
      </div>
      <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-5">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#105D1D]">{t("Video")}</p>
        <h3 data-i18n-done={lang !== "en" ? "" : undefined} className="mt-3 text-3xl font-bold leading-tight tracking-tight text-[#1C4226] sm:text-4xl">
          {before}
          {hl && (
            <motion.span
              className="box-decoration-clone rounded-md bg-[linear-gradient(transparent_58%,rgba(240,200,138,0.75)_58%)] bg-no-repeat px-1"
              initial={{ backgroundSize: reduce ? "100% 100%" : "0% 100%" }}
              whileInView={{ backgroundSize: "100% 100%" }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.9, delay: 0.25, ease: [0.65, 0, 0.35, 1] }}
            >
              {hl}
            </motion.span>
          )}
          {after}
        </h3>
        <p className="mt-3 text-base leading-relaxed text-gray-600 sm:text-lg">{t("See how the Commission protects retirement savings for millions of Nigerians. Watch more in the video archive.")}</p>
        <Link to="/media#videos" className={cn(linkBtn, "mt-6 self-start")}>
          {t("Video archive")}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </div>
    </Rise>
  );
}

/* ─────────────────────────── 05 Industry figures ─────────────────────────── */

export function Figures() {
  const { t } = useI18n();
  return (
    <section id="figures" aria-labelledby="figures-title" className="relative isolate scroll-mt-32 overflow-hidden bg-[#164D20] px-4 py-14 text-white sm:py-20">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(202,141,50,0.25),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(54,160,69,0.35),transparent_55%)]" />
      <div className="mx-auto max-w-7xl">
        <Headline
          id="figures-title"
          n="04"
          kicker="Industry figures"
          title="The pension industry at a glance"
          mark="at a glance"
          dark
          intro="Approved figures from PenCom’s published industry reports. Each one shows the date it refers to."
        />
        <dl className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {figures.map((f, i) => (
            <Rise key={f.label} delay={i * 0.07} className="group relative overflow-hidden rounded-3xl bg-white/[0.06] p-6 ring-1 ring-white/10 backdrop-blur transition hover:bg-white/[0.1]">
              <span aria-hidden="true" className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#F0C88A]/10 transition-transform duration-500 group-hover:scale-150" />
              <dt className="relative text-white/80">{t(f.label)}</dt>
              <dd className="relative mt-2 text-4xl font-bold tracking-tight text-[#F0C88A] sm:text-5xl">
                <CountUp value={f.value} />
              </dd>
              <dd className="relative mt-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/80">{t(f.note)}</dd>
            </Rise>
          ))}
        </dl>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/85">
          <span>{t("Source: PenCom industry reports")}</span>
          <Link to="/resources/reports/q1-2026" className={cn("inline-flex items-center gap-1.5 font-semibold text-[#F0C88A] hover:underline", focus)}>
            {t("Read the Q1 2026 report")}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/performance" className={cn("inline-flex items-center gap-1.5 font-semibold text-[#F0C88A] hover:underline", focus)}>
            {t("See industry performance")}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── 06 Questions and contact ─────────────────────────── */

export function HelpContact() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<number | null>(0);
  const tel = headOffice.phone.replace(/\s/g, "");
  const contacts = [
    { icon: Phone, label: "Call us", value: headOffice.phone, href: `tel:${tel}` },
    { icon: Mail, label: "Email us", value: headOffice.email, href: `mailto:${headOffice.email}` },
    { icon: Building2, label: "Visit an office", value: "Head office in Abuja and offices in every zone", to: "/connect#zonal-offices" },
    { icon: MessageSquareWarning, label: "Make a complaint", value: "We aim to resolve within 14 working days", to: "/connect" },
  ];
  return (
    <section id="help" aria-labelledby="help-title" className="scroll-mt-32 px-4 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl">
        <Headline id="help-title" n="05" kicker="Help" title="Questions and how to reach us" mark="reach us" />
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <ul className="space-y-3 lg:col-span-7">
            {faqs.slice(0, 4).map((f, i) => {
              const on = open === i;
              return (
                <li key={f.question} className={cn("overflow-hidden rounded-2xl bg-white ring-1 transition", on ? "ring-[#14892A] shadow-[0_20px_40px_-28px_rgba(16,93,29,0.6)]" : "ring-black/10")}>
                  <h3>
                    <button
                      type="button"
                      id={`hq-${i}`}
                      aria-expanded={on}
                      aria-controls={`ha-${i}`}
                      onClick={() => setOpen(on ? null : i)}
                      className={cn("flex min-h-16 w-full items-center gap-4 px-5 py-4 text-left font-semibold text-[#1C4226]", focus)}
                    >
                      <span className="flex-1">{t(f.question)}</span>
                      <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition", on ? "rotate-180 bg-[#3D403D] text-white" : "bg-gray-100 text-gray-600")}>
                        <ChevronDown className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div id={`ha-${i}`} role="region" aria-labelledby={`hq-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.3, ease }}>
                        <p className="px-5 pb-5 leading-relaxed text-gray-700">{t(f.answer)}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
            <li>
              <Link to="/resources/faq" className={cn("inline-flex items-center gap-1.5 px-1 pt-2 font-semibold text-[#117F21] hover:underline", focus)}>
                {t("See all questions")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </li>
          </ul>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#F6F8F3] p-6 ring-1 ring-black/5 sm:p-7">
              <button
                type="button"
                onClick={openChat}
                className={cn("group flex w-full items-center gap-4 rounded-2xl bg-[#3D403D] p-5 text-left text-white transition hover:bg-[#14892A]", focus)}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#F0C88A]">
                  <MessageCircle className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="flex-1">
                  <span className="block font-bold">{t("Ask PenCom Assistant")}</span>
                  <span className="block text-sm text-white/90">{t("Quick answers in plain language")}</span>
                </span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
              <ul className="mt-4 divide-y divide-black/5">
                {contacts.map((c) => {
                  const inner = (
                    <>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#105D1D] ring-1 ring-black/10">
                        <c.icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-[#1C4226]">{t(c.label)}</span>
                        <span className="block break-words text-sm text-gray-600">{t(c.value)}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-gray-500 transition group-hover:translate-x-1 group-hover:text-[#117F21]" aria-hidden="true" />
                    </>
                  );
                  const cls = cn("group flex items-center gap-4 py-4", focus);
                  return <li key={c.label}>{c.to ? <Link to={c.to} className={cls}>{inner}</Link> : <a href={c.href} className={cls}>{inner}</a>}</li>;
                })}
              </ul>
              <p className="mt-3 flex items-start gap-2 rounded-2xl bg-white p-4 text-sm text-gray-700 ring-1 ring-black/5">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#117F21]" aria-hidden="true" />
                {t("Never share your RSA PIN, password or bank details in a chat.")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
