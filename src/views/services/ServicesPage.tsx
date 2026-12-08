"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MotionConfig, useReducedMotion } from "@/lib/motion";
import {
  ArrowRight, Banknote, Check, ClipboardList, ExternalLink, FileCheck, HeartPulse, LogOut, MessageCircle, MessageSquareWarning,
  RefreshCw, ShieldCheck, Store, UserCheck, UserPlus, type LucideIcon,
} from "lucide-react";
import { Link, useLocation } from "@/lib/router";
import { cn } from "@/lib/utils";
import { scrollToId } from "@/views/about/primitives";
import Headline from "@/views/homemodern/Headline";
import { FramedPanel, Modal, PageHero, Rise, SectionNav, ease, focus, sectionCls } from "@/views/theme/ui";
import Calculator from "./Calculator";
import { anchorAlias, groupIds, groupOf, journeys, journeysFor, portals, type GroupId } from "./data";
import { Journeys, icons } from "./Journeys";

/**
 * Services, "for everyone" theme (brief §6.2; templates "Guided service journey" and "Online services hub";
 * DES-25, DES-26). Hero with an "I want to…" picker and service tiles → step-by-step journeys (who it's
 * for, eligibility check, what you need, steps, where to go next), grouped by stakeholder in tabs (`?for=`, E6) → pension calculator → online portals,
 * each with a "before you leave this site" screen → help. Old links (/services#pcc, #ppp, #rsa-transfer,
 * #micro, #ehub …) open the matching journey or section.
 */

const portalIcons: Record<string, LucideIcon> = { ehub: FileCheck, pcrs: Banknote, cobra: UserCheck, pencap: RefreshCw, pencare: HeartPulse, ppp: Store };

const verbs: Record<string, string> = {
  "open-rsa": "open a Retirement Savings Account",
  "rsa-transfer": "move my RSA to another PFA",
  retirement: "get my retirement benefits",
  ppp: "save for retirement as a self-employed person",
  pcc: "get a Pension Clearance Certificate",
  enrolment: "enrol my employees",
  pencare: "join Pencare health insurance",
  complaint: "make a complaint",
};

const onThisPage = [
  { id: "journeys", label: "Step-by-step services" },
  { id: "calculator", label: "Pension calculator" },
  { id: "portals", label: "Online services" },
  { id: "help", label: "Get help" },
];

const isGroup = (v: string | null): v is GroupId => !!v && (groupIds as string[]).includes(v);

export default function ServicesPage() {
  const { hash, search } = useLocation();
  const reduce = useReducedMotion();
  const [active, setActive] = useState(journeys[1].anchor);
  const [handoff, setHandoff] = useState<string | null>(null);
  // The hash this page wrote itself (tab or rail click), so the hash effect doesn't scroll for it.
  const own = useRef<string | null>(null);
  const forParam = new URLSearchParams(search).get("for");
  const group: GroupId = isGroup(forParam) ? forParam : groupOf(active);

  /** `?for=` and the journey hash in one history entry, without a navigation or scroll. */
  const write = (g: GroupId, anchor?: string) => {
    own.current = anchor ?? "";
    history.replaceState(history.state, "", `${location.pathname}?for=${g}${anchor ? `#${anchor}` : ""}`);
  };

  // /services#pcc → open that journey (and its group); #calculator, #portals … → scroll to the section.
  useEffect(() => {
    const raw = hash.replace(/^#/, "");
    if (!raw || raw === own.current) return;
    const id = anchorAlias[raw] ?? raw;
    const isJourney = journeys.some((j) => j.anchor === id);
    if (isJourney) setActive(id);
    const t1 = window.setTimeout(() => scrollToId(isJourney ? "journeys" : id, !reduce), 80);
    const t2 = window.setTimeout(() => scrollToId(isJourney ? "journeys" : id, false), 900);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [hash, reduce]);

  // A link to /services?for=retirees (no hash) lands on the tabs.
  const landed = useRef(false);
  useEffect(() => {
    if (landed.current || !search) return;
    landed.current = true;
    if (isGroup(forParam) && !window.location.hash) {
      const t = window.setTimeout(() => scrollToId("journeys", !reduce), 80);
      return () => window.clearTimeout(t);
    }
  }, [search, forParam, reduce]);

  // A journey that is not in the chosen group (e.g. ?for=retirees#pcc) switches to its own group.
  useEffect(() => {
    if (isGroup(forParam) && hash && journeys.some((j) => j.anchor === active) && !journeysFor(forParam).some((j) => j.anchor === active)) {
      const raw = hash.replace(/^#/, "");
      if ((anchorAlias[raw] ?? raw) === active) write(groupOf(active), active);
    }
  }, [forParam, hash, active]);

  const choose = (anchor: string, scroll: boolean) => {
    setActive(anchor);
    write(journeysFor(group).some((j) => j.anchor === anchor) ? group : groupOf(anchor), anchor);
    if (scroll) scrollToId("journeys", !reduce);
  };

  const pickGroup = (g: GroupId) => {
    const list = journeysFor(g);
    const next = list.find((j) => j.anchor === active) ?? list[0];
    if (next) setActive(next.anchor);
    write(g, next?.anchor);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-[#FBFCF9] text-[#1C4226]">
        <Hero onPick={(a) => choose(a, true)} />
        <SectionNav sections={onThisPage} pillId="svc-nav-pill" />
        <Journeys group={group} active={active} onGroup={pickGroup} onChoose={(a) => choose(a, false)} onHandoff={setHandoff} />
        <Calculator />
        <Portals onHandoff={setHandoff} />
        <Help />
        <Handoff portalKey={handoff} onClose={() => setHandoff(null)} />
      </div>
    </MotionConfig>
  );
}

/* ─────────────────────────── Hero ─────────────────────────── */

function Hero({ onPick }: { onPick: (anchor: string) => void }) {
  const [pick, setPick] = useState(journeys[1].anchor);
  return (
    <PageHero
      id="svc-title"
      crumbs={[{ label: "Home", to: "/" }, { label: "Services" }]}
      pill={{ icon: ClipboardList, label: "Pension services" }}
      title="What do you need to do?"
      mark="need to do?"
      intro="Choose a service and we’ll take you through it step by step: who it’s for, what to bring, and which office or portal to use."
      actions={
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onPick(pick);
          }}
          className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-[0_20px_40px_-28px_rgba(16,93,29,0.6)] ring-1 ring-black/10 sm:flex-row sm:items-center"
        >
          <label htmlFor="svc-pick" className="shrink-0 pl-3 font-semibold text-[#105D1D]">
            I want to
          </label>
          <span className="relative min-w-0 flex-1">
            <select
              id="svc-pick"
              value={pick}
              onChange={(e) => setPick(e.target.value)}
              className={cn("min-h-12 w-full appearance-none truncate rounded-xl bg-[#F6F8F3] pl-3 pr-9 font-semibold text-[#1C4226] ring-1 ring-black/5", focus)}
            >
              {journeys.map((j) => (
                <option key={j.anchor} value={j.anchor}>
                  {verbs[j.anchor] ?? j.short}
                </option>
              ))}
            </select>
            <ArrowRight aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rotate-90 text-gray-500" />
          </span>
          <button type="submit" className={cn("group inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#3D403D] px-5 font-semibold text-white transition hover:bg-[#14892A]", focus)}>
            Show me how
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </button>
        </form>
      }
      aside={
        <FramedPanel className="p-4 sm:p-5">
          <p className="px-1 text-xs font-bold uppercase tracking-[0.18em] text-[#105D1D]">Most used services</p>
          <ul className="mt-3 grid grid-cols-2 gap-2.5">
            {journeys.map((j, i) => {
              const Icon = icons[j.icon] ?? UserPlus;
              return (
                <motion.li key={j.anchor} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 + i * 0.04, ease }}>
                  <button
                    type="button"
                    onClick={() => onPick(j.anchor)}
                    className={cn("group flex h-full w-full items-start gap-3 rounded-2xl bg-[#F6F8F3] p-3 text-left ring-1 ring-black/5 transition duration-300 hover:-translate-y-0.5 hover:bg-[#3D403D] hover:text-white", focus)}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#117F21] shadow-sm transition group-hover:bg-[#F0C88A] group-hover:text-[#1A1206]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold leading-snug">{j.short}</span>
                      <span className="block text-xs text-gray-500 transition group-hover:text-white/85">{j.audience}</span>
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </FramedPanel>
      }
    />
  );
}

/* ─────────────────────────── 03 Online services ─────────────────────────── */

function Portals({ onHandoff }: { onHandoff: (key: string) => void }) {
  return (
    <section id="portals" aria-labelledby="portals-title" className={sectionCls}>
      <div className="mx-auto max-w-7xl">
        <Headline
          id="portals-title"
          n="03"
          kicker="Online services"
          title="Which portal do you need?"
          mark="portal"
          intro="Some PenCom services run on their own websites. Each card says what it’s for, and we’ll tell you what to have ready before you leave this site."
        />
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {portals.map((p, i) => {
            const I = portalIcons[p.key] ?? ExternalLink;
            return (
              <li key={p.key}>
                <Rise delay={(i % 3) * 0.06} className="h-full">
                  <button
                    type="button"
                    onClick={() => onHandoff(p.key)}
                    className={cn("group flex h-full w-full flex-col rounded-3xl bg-white p-6 text-left ring-1 ring-black/10 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(22,77,32,0.55)] hover:ring-[#14892A]/30", focus)}
                  >
                    <span className="flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F5E9] text-[#117F21] transition duration-500 group-hover:rotate-6 group-hover:bg-[#3D403D] group-hover:text-[#F0C88A]">
                        <I className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <ExternalLink className="h-5 w-5 text-gray-500 transition group-hover:text-[#117F21]" aria-hidden="true" />
                    </span>
                    <span className="mt-5 block text-xl font-bold">{p.name}</span>
                    <span className="block text-xs text-gray-500">{p.full}</span>
                    <span className="mt-3 block leading-relaxed text-gray-700">{p.use}</span>
                    <span className="mt-auto flex items-center gap-1.5 pt-5 text-sm font-semibold text-[#117F21]">
                      Before you go
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </button>
                </Rise>
              </li>
            );
          })}
        </ul>
        <p className="mt-5 text-sm text-gray-500">Descriptions to be confirmed by each portal’s owner before launch.</p>
      </div>
    </section>
  );
}

/** "Before you leave this site" screen (DES-26): what the portal is for, what to have ready, what happens next. */
function Handoff({ portalKey, onClose }: { portalKey: string | null; onClose: () => void }) {
  const p = portals.find((x) => x.key === portalKey);
  const I = p ? portalIcons[p.key] ?? ExternalLink : ExternalLink;
  return (
    <Modal open={!!p} onClose={onClose} labelledBy="handoff-title" className="max-w-lg">
      {p && (
        <>
          <div className="relative overflow-hidden bg-[#3D403D] p-7 pr-16 text-white">
            <I aria-hidden="true" className="absolute -right-4 -top-4 h-36 w-36 text-white/[0.07]" />
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#F0C88A]">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              You’re about to leave this site
            </p>
            <h2 id="handoff-title" className="mt-3 text-2xl font-bold">
              {p.full}
            </h2>
            <p className="mt-2 text-white/80">{p.use}</p>
          </div>
          <div className="space-y-5 p-7">
            {p.prepare ? (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-gray-500">Have these ready</h3>
                <ul className="mt-3 space-y-2">
                  {p.prepare.map((x) => (
                    <li key={x} className="flex gap-3 text-sm text-gray-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#117F21]" aria-hidden="true" />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="rounded-xl bg-[#F6F8F3] p-3 text-sm text-gray-600">A checklist for this portal will be added by its owner.</p>
            )}
            {p.next && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-gray-500">What happens next</h3>
                <p className="mt-2 text-sm text-gray-700">{p.next}</p>
              </div>
            )}
            <p className="flex gap-2 rounded-xl bg-[#FFF8E1] p-3 text-xs text-[#5C4300]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              Check the address bar shows a pencom.gov.ng address before you sign in. PenCom will never ask for your password by phone or SMS.
            </p>
            <div className="flex flex-wrap gap-3">
              {p.url ? (
                <a href={p.url} target="_blank" rel="noopener noreferrer" onClick={onClose} className={cn("inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#3D403D] px-5 font-semibold text-white transition hover:bg-[#14892A]", focus)}>
                  Continue to {p.name}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : (
                <span className="inline-flex min-h-11 items-center rounded-xl bg-gray-100 px-5 text-sm font-semibold text-gray-500">Portal link to be confirmed</span>
              )}
              <button type="button" onClick={onClose} className={cn("min-h-11 rounded-xl px-5 font-semibold text-gray-700 ring-1 ring-black/10 hover:bg-gray-50", focus)}>
                Stay here
              </button>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}

/* ─────────────────────────── 04 Help ─────────────────────────── */

function Help() {
  const cards = [
    { icon: MessageCircle, title: "Ask PenCom Assistant", body: "Quick answers in plain language, from our published guidance.", chat: true, tone: "green" },
    { icon: MessageSquareWarning, title: "Report an employer", body: "Deducting pension from your pay but not remitting it? Tell us.", to: "/connect#report", tone: "red" },
    { icon: UserCheck, title: "Find a PFA", body: "Contacts for every licensed Pension Fund Administrator.", to: "/operators#pfas", tone: "gold" },
  ] as const;
  return (
    <section id="help" aria-labelledby="help-title" className={cn(sectionCls, "bg-[#F6F8F3] pb-24")}>
      <div className="mx-auto max-w-7xl">
        <Headline id="help-title" n="04" kicker="Get help" title="Still not sure? We’ll help" mark="We’ll help" />
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {cards.map((c, i) => {
            const cls = cn(
              "group flex h-full w-full flex-col rounded-3xl p-7 text-left transition duration-300 hover:-translate-y-1",
              c.tone === "green" ? "bg-[#3D403D] text-white shadow-[0_30px_60px_-30px_rgba(22,77,32,0.7)]" : c.tone === "red" ? "bg-white ring-1 ring-[#B52026]/20" : "bg-[#FFF8E1] ring-1 ring-[#CA8D32]/25",
              focus,
            );
            const inner = (
              <>
                <span className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", c.tone === "green" ? "bg-white/10 text-[#F0C88A]" : c.tone === "red" ? "bg-[#FCEBEB] text-[#B52026]" : "bg-white text-[#8A6100]")}>
                  <c.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="mt-5 block text-xl font-bold">{c.title}</span>
                <span className={cn("mt-1 block", c.tone === "green" ? "text-white/90" : "text-gray-600")}>{c.body}</span>
                <span className="mt-auto block pt-6">
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </>
            );
            return (
              <Rise key={c.title} delay={i * 0.06}>
                {"chat" in c ? (
                  <button type="button" onClick={() => document.getElementById("chat-trigger")?.click()} className={cls}>
                    {inner}
                  </button>
                ) : (
                  <Link to={c.to} className={cls}>
                    {inner}
                  </Link>
                )}
              </Rise>
            );
          })}
        </div>
      </div>
    </section>
  );
}
