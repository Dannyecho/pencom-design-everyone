"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import { ArrowRight, ChevronLeft, ChevronRight, ListChecks, Megaphone, Pause, Play, X } from "lucide-react";
import { Link } from "@/lib/router";
import { isAlertLevel, levelName, openUpdates, siteNotices, type NoticeLevel } from "@/lib/alerts";
import { cn } from "@/lib/utils";

/** Session key: the reader closed the strip for this visit. The root layout reads it before paint (no jump). */
export const STRIP_HIDDEN = "pencom:updates-hidden";

const focus = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#105D1D]";
const ctl = cn("flex h-8 w-8 items-center justify-center rounded-full text-[#1C4226] transition hover:bg-white hover:text-[#105D1D]", focus);

export function LevelChip({ level, label, className }: { level: NoticeLevel; label: string; className?: string }) {
  const alert = isAlertLevel(level);
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white", alert ? "bg-[#9D2B1F]" : "bg-[#3D403D]", className)}>
      {alert && (
        <span className="relative inline-flex h-1.5 w-1.5" aria-hidden="true">
          <span className="absolute inset-0 rounded-full bg-white opacity-75 motion-safe:animate-ping" />
          <span className="relative h-1.5 w-1.5 rounded-full bg-white" />
        </span>
      )}
      <span className="sr-only">{levelName[level]}: </span>
      {label}
    </span>
  );
}

/**
 * Updates strip under the main menu, on every page (replaces the header bell). One update at a time; each is one link.
 * Turns every 8 s, pauses on hover, focus, touch, the pause button, or when the reader prefers less motion.
 * Swipe on phones. "All updates" opens the drawer (UpdatesDrawer). × hides it for the visit.
 */
export default function UpdatesTicker() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [announce, setAnnounce] = useState(false); // read changes aloud only after the reader moves it
  const count = siteNotices.length;

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(STRIP_HIDDEN) === "1") setHidden(true);
    } catch {
      /* storage unavailable */
    }
  }, []);

  // Keep the space under the header in step with the strip. The head script sets "strip-off" before paint, but if
  // React has to rebuild the page on load (a hydration mismatch, e.g. iOS turning the phone number into a link)
  // it clears every attribute on <html>: the strip stays gone and its empty band would stay behind.
  useEffect(() => {
    document.documentElement.classList.toggle("strip-off", hidden);
  }, [hidden]);

  const go = (d: number) => {
    setAnnounce(true);
    setIndex((i) => (i + d + count) % count);
  };

  const touchX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
    setHover(true);
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchX.current;
    touchX.current = null;
    setHover(false);
    if (start === null) return;
    const dx = e.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  const paused = stopped || hover || !!reduce;
  useEffect(() => {
    if (paused || hidden || count < 2) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % count), 8000);
    return () => window.clearInterval(timer);
  }, [paused, hidden, count]);

  const close = () => {
    setHidden(true);
    try {
      window.sessionStorage.setItem(STRIP_HIDDEN, "1");
    } catch {
      /* lasts for this page only */
    }
  };

  if (hidden || count === 0) return null;
  const item = siteNotices[index];

  return (
    <div
      id="updates-strip"
      role="region"
      aria-label="Latest updates"
      className="border-b border-[#105D1D]/15 bg-[#E8F5E9] text-[#0B1F10]"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setHover(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:h-10 sm:gap-3">
        <span className="hidden shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#105D1D] md:inline-flex">
          <Megaphone className="h-4 w-4" aria-hidden="true" /> Updates
        </span>

        <div className="min-w-0 flex-1" aria-live={announce ? "polite" : "off"} aria-atomic="true">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={item.id} initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : -8 }} transition={{ duration: 0.25 }}>
              <Link to={item.href} className={cn("group flex min-w-0 items-center gap-2 rounded-lg py-1", focus)}>
                <LevelChip level={item.level} label={item.label} className="hidden sm:inline-flex" />
                <span className="line-clamp-2 min-w-0 text-[13px] leading-snug sm:line-clamp-1 sm:text-sm">
                  <LevelChip level={item.level} label={item.label} className="mr-1.5 px-2 py-px align-[1px] text-[10px] sm:hidden" />
                  <span className="underline decoration-[#105D1D]/30 underline-offset-[3px] group-hover:text-[#105D1D] group-hover:decoration-[#105D1D]">{item.text}</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#105D1D] ring-1 ring-[#105D1D]/30 transition-colors group-hover:bg-[#3D403D] group-hover:text-white">
                  <span className="sm:hidden">Read</span>
                  <span className="hidden sm:inline">Read more</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex shrink-0 items-center">
          <button type="button" onClick={() => go(-1)} className={cn(ctl, "hidden sm:flex")} aria-label="Previous update">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="hidden w-8 text-center text-xs tabular-nums text-[#3D5544] sm:inline">
            {index + 1}/{count}
          </span>
          <button type="button" onClick={() => go(1)} className={cn(ctl, "hidden sm:flex")} aria-label="Next update">
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          {!reduce && (
            <button type="button" onClick={() => setStopped((s) => !s)} className={ctl} aria-label={stopped ? "Play updates" : "Pause updates"}>
              {stopped ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>
          )}
          <button
            type="button"
            onClick={openUpdates}
            className={cn("ml-1 inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-xs font-semibold text-[#105D1D] ring-1 ring-[#105D1D]/30 transition hover:bg-white sm:px-3", focus)}
          >
            <ListChecks className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">All updates</span>
          </button>
          <button type="button" onClick={close} className={cn(ctl, "ml-0.5")} aria-label="Hide updates for this visit">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
