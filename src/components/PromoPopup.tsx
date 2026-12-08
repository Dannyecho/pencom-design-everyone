"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "@/lib/router";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { useI18n } from "@/i18n/context";
import { cn } from "@/lib/utils";
import { go } from "@/views/home/SiteSearch";

/**
 * Home-page updates popup (design from option A): approved PenCom updates that play like a slider.
 * Shows a moment after the home page opens unless the person ticked "Don't show this again" for the current
 * VERSION. Add ?promo=1 to the URL to force it for testing.
 * The picture column is wider than the words column on computers; on phones the picture sits on top.
 * Each update fills a progress bar, then the next one shows. Hover or the pause button stops it.
 * Updates carry optional start/end dates so expired ones drop out on their own.
 */
export type Promo = {
  id: string;
  label: string;
  /** Alerts (fraud, deadlines) get a red label. */
  alert?: boolean;
  /** Sample dates carried over from design option A: replace with real publication dates. */
  date?: string;
  title: string;
  text: string;
  cta: { label: string; href?: string; chat?: boolean; external?: boolean };
  image: string;
  /** Tailwind object-position classes so faces stay in frame. */
  position?: string;
  starts?: string;
  ends?: string;
};

const today = new Date().toISOString().slice(0, 10);

export const promos: Promo[] = [
  {
    id: "dg-message",
    label: "From the Director General",
    date: "17 Nov 2026",
    title: "Faster, simpler service for retirees",
    text: "A message from the Director General on our priorities for retirees and contributors this year.",
    cta: { label: "Read the message", href: "/about#executive" },
    image: "/exec-dg.jpg",
    position: "object-[center_18%]",
  },
  {
    id: "circular-pencare-consent",
    label: "New circular",
    date: "10 Nov 2026",
    title: "Pencare enrolment for retirees",
    text: "PFAs must now get each retiree's consent before enrolling them in Pencare health insurance.",
    cta: { label: "Read the circular", href: "/regulations/doc/circular-on-obtaining-retirees-consent-for-enrolment-into-the-pencare-initiative" },
    image: "/news-circular.png",
    position: "object-center md:object-[20%_center]",
  },
  {
    id: "fraud-alert",
    label: "Fraud alert",
    alert: true,
    date: "14 Nov 2026",
    title: "PenCom will never ask for your PIN",
    text: "Do not share your RSA PIN, password or bank details with anyone who calls or messages you.",
    cta: { label: "Report a scam", href: "/connect#report" },
    image: "/banner-elders.jpg",
    position: "object-[60%_center]",
  },
  {
    id: "ppp",
    label: "Personal Pension Plan",
    date: "22 Oct 2026",
    title: "Self-employed? Start saving today",
    text: "Traders, artisans and small business owners can now save for retirement in amounts that suit them.",
    cta: { label: "Find out more", href: "/services#ppp" },
    image: "/banner-family.jpg",
    position: "object-[55%_center]",
  },
].filter((p: Promo) => (!p.starts || p.starts <= today) && (!p.ends || p.ends >= today));

/** Change when new updates are published, so people who hid the popup see it again. */
const VERSION = "2026-11-17";
const KEY = "pencom:promo-hide";
const DELAY = 1000;
const SLIDE_MS = 7000;

/** The popup is closed (or the page left before it showed): let waiting surprises go ahead. */
function promoDone() {
  if (!document.documentElement.dataset.promo) return;
  delete document.documentElement.dataset.promo;
  window.dispatchEvent(new Event("pencom:promo-done"));
}

export default function PromoPopup({ items = promos }: { items?: Promo[] }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [hideNext, setHideNext] = useState(false);
  const paused = hovering || stopped;
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const hideRef = useRef(false);
  hideRef.current = hideNext;
  const n = items.length;
  const many = n > 1;

  useEffect(() => {
    if (!n) return;
    let hidden = false;
    try {
      const force = /[?&]promo=1/.test(window.location.href);
      hidden = !force && localStorage.getItem(KEY) === VERSION;
    } catch {
      /* storage unavailable: show it */
    }
    if (hidden) return;
    // Other first-load surprises (the notices preview) wait until the popup is done.
    document.documentElement.dataset.promo = "pending";
    const id = window.setTimeout(() => {
      lastFocus.current = document.activeElement as HTMLElement | null;
      document.documentElement.dataset.promo = "open";
      setIndex(0);
      setOpen(true);
    }, DELAY);
    return () => {
      window.clearTimeout(id);
      promoDone();
    };
  }, [n]);

  const close = useCallback(() => {
    setOpen(false);
    promoDone();
    if (hideRef.current) {
      try {
        localStorage.setItem(KEY, VERSION);
      } catch {
        /* ignore */
      }
    }
    window.setTimeout(() => lastFocus.current?.focus?.(), 0);
  }, []);

  const step = useCallback((d: number) => setIndex((i) => (i + d + n) % n), [n]);

  // Keyboard: Escape closes, arrows slide, Tab stays inside the dialog.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Focus the dialog itself: keyboard users start inside it, mouse users see no ring.
    const t0 = window.setTimeout(() => dialogRef.current?.focus({ preventScroll: true }), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (many && e.key === "ArrowRight") step(1);
      if (many && e.key === "ArrowLeft") step(-1);
      if (e.key === "Tab" && dialogRef.current) {
        const f = [...dialogRef.current.querySelectorAll<HTMLElement>("button, a[href], input")].filter((el) => !el.hasAttribute("disabled"));
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t0);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, many, close, step]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const swipe = info.offset.x + info.velocity.x * 0.2;
    if (swipe < -60) step(1);
    else if (swipe > 60) step(-1);
  };

  const p = items[index];
  const next = items[(index + 1) % n];
  const focus = "focus-visible:outline-none focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FFD84D]";
  const roundBtn = cn("grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#C7D6CC] text-[#1A3A22] transition hover:border-[#068537] hover:bg-[#EAF5EE]", focus);

  return (
    <AnimatePresence>
      {open && p && (
        <motion.div
          key="promo"
          className="fixed inset-0 z-[120] flex items-end justify-center p-3 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label={t("Close")}
            tabIndex={-1}
            onClick={close}
            className="absolute inset-0 cursor-default bg-[#12331C]/60 backdrop-blur-sm"
          />

          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-roledescription={many ? t("carousel") : undefined}
            aria-labelledby="promo-title"
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            className="relative max-h-[calc(100svh-1.5rem)] w-full max-w-md overflow-y-auto overflow-x-hidden rounded-[28px] bg-white shadow-[0_40px_120px_-20px_rgba(0,0,0,0.55)] outline-none focus-visible:ring-0 focus-visible:ring-offset-0 md:grid md:max-w-[1040px] md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
            initial={{ y: reduce ? 0 : 60, scale: reduce ? 1 : 0.94, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: reduce ? 0 : 40, scale: reduce ? 1 : 0.96, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
          >
            <button
              type="button"
              onClick={close}
              aria-label={t("Close")}
              className={cn(
                "absolute right-3 top-3 z-20 grid h-11 w-11 place-items-center rounded-full bg-white/90 text-[#1A3A22] shadow-lg backdrop-blur transition hover:rotate-90 hover:bg-white",
                focus,
              )}
            >
              <X className="h-5 w-5" />
            </button>

            {/* Picture: the wider column on computers, a banner on top on phones. Swipe to change. */}
            <motion.div
              className={cn("relative h-60 overflow-hidden bg-[#12331C] sm:h-72 md:h-auto md:min-h-[500px]", many && "touch-pan-y")}
              drag={many ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.15}
              dragSnapToOrigin
              onDragEnd={many ? onDragEnd : undefined}
            >
              <AnimatePresence initial={false}>
                <motion.img
                  key={p.id}
                  src={p.image}
                  alt=""
                  draggable={false}
                  className={cn("absolute inset-0 h-full w-full select-none object-cover", p.position)}
                  initial={{ opacity: 0, scale: reduce ? 1 : 1.12 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ opacity: { duration: 0.5 }, scale: { duration: reduce ? 0 : SLIDE_MS / 1000, ease: "linear" } }}
                />
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12331C]/70 via-transparent to-black/10" />
              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-xl bg-white py-1 pl-1.5 pr-3 shadow">
                <img src="/pencom-logo.png" alt="" className="h-7 w-7 object-contain" />
                <span className="text-[10px] font-extrabold uppercase leading-tight tracking-wider text-[#12331C]">
                  PenCom
                  <br />
                  {t("Updates")}
                </span>
              </div>
              <span
                className={cn(
                  "absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] shadow",
                  p.alert ? "bg-[#9D2B1F] text-white" : "bg-[#FFD84D] text-[#12331C]",
                )}
              >
                <span className={cn("h-1.5 w-1.5 animate-pulse rounded-full", p.alert ? "bg-white" : "bg-[#068537]")} />
                {t(p.label)}
              </span>
            </motion.div>

            {/* Words */}
            <div className="flex flex-col p-6 sm:p-8" aria-live={paused ? "polite" : "off"}>
              <p className="pr-12 text-xs font-bold uppercase tracking-[0.14em] text-[#068537]">
                {t("Latest from PenCom")} · {t("{a} of {b}", { a: index + 1, b: n })}
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={p.id}
                  className="mt-3"
                  initial={{ opacity: 0, y: reduce ? 0 : 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduce ? 0 : -10 }}
                  transition={{ duration: 0.25 }}
                >
                  {p.date && (
                    <p className="flex items-center gap-1.5 text-sm text-[#5B6B60]">
                      <CalendarDays className="h-4 w-4" aria-hidden="true" /> {p.date}
                    </p>
                  )}
                  <h2 id="promo-title" className="mt-1.5 text-2xl font-black leading-tight text-[#1A3A22] sm:text-[1.75rem]">
                    {t(p.title)}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-[#3B4A40]">{t(p.text)}</p>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      go(p.cta, navigate);
                    }}
                    className={cn(
                      "group mt-5 inline-flex items-center gap-3 rounded-full bg-[#068537] py-2.5 pl-6 pr-2 text-base font-bold text-white shadow-[0_14px_30px_-10px_rgba(6,133,55,0.7)] transition hover:bg-[#057530]",
                      focus,
                    )}
                  >
                    {t(p.cta.label)}
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#FFD84D] text-[#12331C] transition group-hover:translate-x-0.5">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </button>
                </motion.div>
              </AnimatePresence>

              {many && (
                <>
                  {/* Progress bars: the current one fills, then the next update shows. */}
                  <div className="mt-7 flex items-center gap-2">
                    <div className="grid flex-1 gap-1.5" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} role="group" aria-label={t("Choose an update")}>
                      {items.map((it, i) => (
                        <button
                          key={it.id}
                          type="button"
                          onClick={() => setIndex(i)}
                          aria-label={t("Update {a} of {b}: {title}", { a: i + 1, b: n, title: t(it.title) })}
                          aria-current={i === index ? "true" : undefined}
                          className={cn("flex h-6 items-center rounded-full", focus)}
                        >
                          <span className="block h-1.5 w-full overflow-hidden rounded-full bg-[#E3EBE5]">
                            {(i < index || (i === index && reduce)) && <span className="block h-full bg-[#068537]" />}
                            {i === index && !reduce && (
                              <span
                                key={index}
                                className="block h-full origin-left bg-[#068537]"
                                style={{ animation: `promo-progress ${SLIDE_MS}ms linear forwards`, animationPlayState: paused ? "paused" : "running" }}
                                onAnimationEnd={() => step(1)}
                              />
                            )}
                          </span>
                        </button>
                      ))}
                    </div>
                    {!reduce && (
                      <button type="button" onClick={() => setStopped(!stopped)} className={roundBtn} aria-label={stopped ? t("Play updates") : t("Pause updates")}>
                        {stopped ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                      </button>
                    )}
                    <button type="button" onClick={() => step(-1)} className={roundBtn} aria-label={t("Previous update")}>
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button type="button" onClick={() => step(1)} className={roundBtn} aria-label={t("Next update")}>
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Up next: a small preview of the following update. */}
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className={cn("group -mx-2 mt-4 flex items-center gap-3 rounded-xl p-2 text-left hover:bg-[#F6F8F3]", focus)}
                  >
                    <img src={next.image} alt="" className={cn("h-14 w-14 shrink-0 rounded-lg object-cover", next.position)} />
                    <span className="min-w-0">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-[#5B6B60]">{t("Up next")}</span>
                      <span className="line-clamp-2 block text-sm font-semibold leading-snug text-[#1A3A22] group-hover:text-[#068537]">{t(next.title)}</span>
                    </span>
                  </button>
                </>
              )}

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#E3EBE5] pt-5 md:mt-auto">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[#3B4A40]">
                  <input type="checkbox" checked={hideNext} onChange={(e) => setHideNext(e.target.checked)} className={cn("h-4 w-4 accent-[#068537]", focus)} />
                  {t("Don't show this again")}
                </label>
                <button type="button" onClick={close} className={cn("rounded-full px-3 py-2 text-sm font-semibold text-[#068537] underline-offset-4 hover:underline", focus)}>
                  {t("Close")}
                </button>
              </div>
            </div>
          </motion.div>
          <style>{`@keyframes promo-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
