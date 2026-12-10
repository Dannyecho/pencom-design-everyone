"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { animate, motion, useInView } from "framer-motion";
import { useReducedMotion } from "@/lib/motion";
import {
  Award, Eye, HeartHandshake, Scale, Shield, ShieldCheck, TrendingUp, Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/context";

export const icons: Record<string, LucideIcon> = {
  shield: ShieldCheck,
  scale: Scale,
  users: Users,
  trend: TrendingUp,
  award: Award,
  eye: Eye,
  heart: HeartHandshake,
  plain: Shield,
};

export const ease = [0.16, 1, 0.3, 1] as const;

export const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease },
};

/** Section ids that share a URL with the mega menu, footer and "On this page" nav. */
export const sectionAliases: Record<string, string> = {
  "why-us": "overview",
  stakeholders: "charter",
  "dg-corner": "executive",
  board: "structure",
  signing: "history-2004",
};

/*
 * Jumps to sections. A smooth scroll aims at where the section was when it started; images and lazy
 * content above the target can move it on the way, so when the scroll comes to rest the target is
 * checked and snapped into place. While that runs (and until the reader scrolls again), the "On this
 * page" bars keep the clicked tab selected instead of following the sections the scroll passes.
 */
const SETTLED = "pencom:scroll-settled";
let jump: { id: string; done: boolean; y: number; until: number } | null = null;
let stopJump: (() => void) | null = null;

/** Where a section's top lands after a jump: html scroll-padding plus the section's scroll-margin. */
function landing(el: Element) {
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  return pad + (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
}

function atBottom() {
  return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
}

/** The section a jump is heading to (or has just reached, while the reader has not scrolled since). */
export function jumpTarget(): string | null {
  if (!jump) return null;
  if (!jump.done) return performance.now() < jump.until ? jump.id : null;
  return Math.abs(window.scrollY - jump.y) < 4 ? jump.id : null;
}

export function scrollToId(id: string, smooth = true) {
  const target = sectionAliases[id] ?? id;
  const el = document.getElementById(target);
  if (!el) return;
  stopJump?.();
  el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  jump = { id: target, done: false, y: 0, until: performance.now() + 2500 };

  let idle = 0;
  let fixes = 0;
  const finish = () => {
    window.clearTimeout(idle);
    const off = el.getBoundingClientRect().top - landing(el);
    // Snap if the page moved under the scroll (not when the page simply cannot scroll any further).
    if (Math.abs(off) > 2 && !(off > 0 && atBottom()) && fixes++ < 3) {
      el.scrollIntoView({ behavior: "auto", block: "start" });
      idle = window.setTimeout(finish, 120);
      return;
    }
    cleanup();
    if (jump) jump = { ...jump, done: true, y: window.scrollY };
    window.dispatchEvent(new Event(SETTLED));
  };
  const onScroll = () => {
    window.clearTimeout(idle);
    idle = window.setTimeout(finish, 120);
  };
  // The reader takes over: stop steering and let the bars follow the scroll again.
  const onUser = () => {
    cleanup();
    jump = null;
  };
  const cleanup = () => {
    window.clearTimeout(idle);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("wheel", onUser);
    window.removeEventListener("touchstart", onUser);
    window.removeEventListener("keydown", onUser);
    stopJump = null;
  };
  stopJump = () => {
    cleanup();
    jump = null;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("wheel", onUser, { passive: true });
  window.addEventListener("touchstart", onUser, { passive: true });
  window.addEventListener("keydown", onUser);
  idle = window.setTimeout(finish, smooth ? 400 : 60);
}

/**
 * The current section for an "On this page" bar: the clicked one during a jump; otherwise the last
 * section whose top has reached where jumps land (or `line`, px from the top, if given). At the very
 * bottom of the page, short closing sections that can never reach that line still get their turn.
 */
export function currentSection(ids: string[], line?: number): string | undefined {
  const locked = jumpTarget();
  if (locked && ids.includes(locked)) return locked;
  let cur = ids[0];
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= (line ?? landing(el)) + 24) cur = id;
  }
  if (atBottom()) {
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top < window.innerHeight * 0.5) cur = id;
    }
  }
  return cur;
}

/** Calls `update` on scroll (once a frame), resize and when a jump settles; returns the cleanup. */
export function onSectionChange(update: () => void) {
  let frame = 0;
  const run = () => {
    frame = 0;
    update();
  };
  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(run);
  };
  update();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener(SETTLED, schedule);
  return () => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    window.removeEventListener(SETTLED, schedule);
    window.cancelAnimationFrame(frame);
  };
}

/* ─────────────────────────── Eyebrow + heading ─────────────────────────── */

/**
 * Section title used across the site: a pill eyebrow with a glowing dot and a one-time shine,
 * the heading with its key words in a brand gradient and a hand-drawn underline that draws
 * itself in, and an accent bar when there is no highlight. Motion runs once and is skipped
 * for readers who prefer reduced motion.
 */
export function SectionHeading({
  eyebrow,
  title,
  highlight,
  intro,
  center = false,
  dark = false,
  id,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  intro?: ReactNode;
  center?: boolean;
  dark?: boolean;
  id?: string;
}) {
  const { t, lang } = useI18n();
  const reduce = useReducedMotion();
  const gid = useId().replace(/:/g, "");
  // Translate the whole heading, then find the translated highlight inside it.
  const T = t(title);
  const H = highlight ? t(highlight) : undefined;
  const hl = H && T.includes(H) ? H : undefined;
  const [before, after] = hl ? T.split(hl) : [T, ""];
  const done = lang !== "en" && T !== title ? "" : undefined;
  const view = { once: true, margin: "-60px" } as const;

  return (
    <motion.div {...reveal} className={cn("relative max-w-3xl", center && "mx-auto text-center")}>
      {/* Eyebrow pill */}
      <span
        className={cn(
          "relative inline-flex items-center gap-2.5 overflow-hidden rounded-full py-1 pl-1 pr-4 text-[11px] font-bold uppercase tracking-[0.18em] ring-1 backdrop-blur",
          dark ? "bg-white/[0.08] text-[#F0C88A] ring-white/15" : "bg-[#E8F5E9]/80 text-[#105D1D] ring-[#14892A]/15",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "relative flex h-6 w-6 items-center justify-center rounded-full",
            dark ? "bg-gradient-to-br from-[#F0C88A] to-[#CA8D32]" : "bg-gradient-to-br from-[#36A045] to-[#105D1D]",
          )}
        >
          <span className={cn("h-2 w-2 rounded-full", dark ? "bg-[#11421A]" : "bg-[#F0C88A]")} />
          {!reduce && (
            <motion.span
              className={cn("absolute inset-0 rounded-full", dark ? "bg-[#F0C88A]" : "bg-[#2E913D]")}
              initial={{ scale: 1, opacity: 0.5 }}
              whileInView={{ scale: 1.9, opacity: 0 }}
              viewport={view}
              transition={{ duration: 1.4, repeat: 2, ease: "easeOut" }}
            />
          )}
        </span>
        <span className="relative">{eyebrow}</span>
        {!reduce && (
          <motion.span
            aria-hidden="true"
            className={cn("pointer-events-none absolute inset-y-0 w-10 -skew-x-12", dark ? "bg-white/20" : "bg-white/70")}
            initial={{ left: "-20%" }}
            whileInView={{ left: "120%" }}
            viewport={view}
            transition={{ duration: 1.1, delay: 0.35, ease: "easeInOut" }}
          />
        )}
      </span>

      <h2
        id={id}
        data-i18n-done={done}
        className={cn(
          "mt-5 text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl lg:text-[2.75rem]",
          dark ? "text-white" : "text-[#164D20]",
        )}
      >
        {before}
        {hl && (
          <span className="relative inline-block">
            <span
              className={cn(
                "relative z-10 bg-clip-text text-transparent",
                dark
                  ? "bg-gradient-to-r from-[#F0C88A] via-[#E9B949] to-[#CA8D32]"
                  : "bg-gradient-to-r from-[#14892A] via-[#36A045] to-[#CA8D32]",
              )}
            >
              {hl}
            </span>
            {/* Hand-drawn underline */}
            <svg aria-hidden="true" viewBox="0 0 200 14" preserveAspectRatio="none" className="absolute -bottom-2.5 left-0 h-3.5 w-full overflow-visible">
              <defs>
                <linearGradient id={`ul-${gid}`} x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stopColor={dark ? "#F0C88A" : "#2E913D"} />
                  <stop offset="100%" stopColor="#CA8D32" />
                </linearGradient>
              </defs>
              <motion.path
                d="M3 10 C 45 3, 95 2, 140 5 S 190 9, 197 6"
                fill="none"
                stroke={`url(#ul-${gid})`}
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: reduce ? 1 : 0, opacity: reduce ? 0.9 : 0 }}
                whileInView={{ pathLength: 1, opacity: 0.9 }}
                viewport={view}
                transition={{ duration: 0.9, delay: 0.25, ease: [0.65, 0, 0.35, 1] }}
              />
            </svg>
          </span>
        )}
        {after}
      </h2>

      {!hl && (
        <motion.span
          aria-hidden="true"
          className={cn(
            "mt-5 block h-1.5 w-16 rounded-full bg-gradient-to-r",
            dark ? "from-[#F0C88A] to-[#CA8D32]" : "from-[#14892A] to-[#CA8D32]",
            center ? "mx-auto origin-center" : "origin-left",
          )}
          initial={{ scaleX: reduce ? 1 : 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={view}
          transition={{ duration: 0.7, delay: 0.2, ease }}
        />
      )}

      {intro && (
        <p className={cn("mt-5 text-base leading-relaxed sm:text-lg", dark ? "text-white/85" : "text-gray-600")}>
          {intro}
        </p>
      )}
    </motion.div>
  );
}

export function CountUp({ value, className, duration = 1.8 }: { value: string; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const match = value.match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/);
  const zero = match ? `${match[1]}0${match[3]}` : value;
  const [display, setDisplay] = useState(reduce || !match ? value : zero);

  useEffect(() => {
    if (!match) return;
    if (reduce) {
      setDisplay(value);
      return;
    }
    if (!inView) return;
    const [, pre, num, suf] = match;
    const target = parseFloat(num.replace(/,/g, ""));
    const decimals = (num.split(".")[1] || "").length;
    const commas = num.includes(",");
    const controls = animate(0, target, {
      duration,
      ease,
      onUpdate: (v) => {
        const s = commas
          ? v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
          : v.toFixed(decimals);
        setDisplay(`${pre}${s}${suf}`);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}

/* ─────────────────────────── Cursor spotlight ─────────────────────────── */

export function Spotlight({
  children,
  className,
  color = "rgba(202,141,50,0.18)",
  size = 420,
  style,
}: {
  children: ReactNode;
  className?: string;
  color?: string;
  size?: number;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--sx", `${e.clientX - r.left}px`);
        el.style.setProperty("--sy", `${e.clientY - r.top}px`);
      }}
      className={cn("group/spot relative isolate overflow-hidden", className)}
      style={style}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          background: `radial-gradient(${size}px circle at var(--sx, 50%) var(--sy, 50%), ${color}, transparent 65%)`,
        }}
      />
      {children}
    </div>
  );
}

/* ─────────────────────────── 3D tilt card ─────────────────────────── */

export function Tilt({ children, className, max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [t, setT] = useState({ x: 0, y: 0 });
  return (
    <motion.div
      ref={ref}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        setT({ x: -py * max, y: px * max });
      }}
      onPointerLeave={() => setT({ x: 0, y: 0 })}
      animate={{ rotateX: t.x, rotateY: t.y }}
      transition={{ type: "spring", stiffness: 200, damping: 18, mass: 0.6 }}
      style={{ transformPerspective: 900 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Subtle dotted grid used behind dark sections. */
export function GridBackdrop({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0", className)}
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
        backgroundSize: "56px 56px",
        maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
      }}
    />
  );
}
