"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Accessibility, ChevronDown, Contrast, Link2, MousePointer2, PauseCircle, RotateCcw, Type, WrapText } from "lucide-react";
import { A11Y_DEFAULTS, resetA11y, setA11y, useA11y, type A11ySettings, type TextSize } from "@/lib/a11y";
import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const focusRing = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#105D1D]";

const switches: { key: keyof Omit<A11ySettings, "text">; label: string; hint: string; Icon: typeof Contrast }[] = [
  { key: "contrast", label: "High contrast", hint: "Darker text and stronger borders", Icon: Contrast },
  { key: "underline", label: "Underline links", hint: "Every link is underlined", Icon: Link2 },
  { key: "spacing", label: "Readable spacing", hint: "More space between lines, words and letters", Icon: WrapText },
  { key: "motion", label: "Reduce motion", hint: "Stops sliders, moving updates and effects", Icon: PauseCircle },
  { key: "cursor", label: "Large cursor", hint: "A bigger mouse pointer", Icon: MousePointer2 },
];

const sizes: { value: TextSize; label: string }[] = [
  { value: 100, label: "100%" },
  { value: 115, label: "115%" },
  { value: 130, label: "130%" },
];

/** The settings themselves: used in the top-bar panel and in the phone menu. */
export function A11yOptions({ className }: { className?: string }) {
  const s = useA11y();
  const id = useId();
  const changed = JSON.stringify(s) !== JSON.stringify(A11Y_DEFAULTS);

  return (
    <div className={cn("space-y-3", className)}>
      <fieldset>
        <legend className="mb-2 flex items-center gap-2 text-sm font-bold text-[#0E2414]">
          <Type className="h-4 w-4 text-[#117F21]" aria-hidden="true" /> Text size
        </legend>
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[#F1F5EF] p-1">
          {sizes.map((z) => {
            const on = s.text === z.value;
            return (
              <label
                key={z.value}
                className={cn(
                  "relative flex min-h-11 cursor-pointer items-center justify-center rounded-xl font-bold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-[#105D1D]",
                  on ? "bg-[#105D1D] text-white shadow-sm" : "text-[#1C4226] hover:bg-white",
                )}
              >
                <input type="radio" name={`${id}-text`} value={z.value} checked={on} onChange={() => setA11y({ text: z.value })} className="sr-only" />
                <span aria-hidden="true" style={{ fontSize: `${0.8 + (z.value - 100) / 150}rem` }}>A</span>
                <span className="ml-1 text-xs">{z.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <ul className="space-y-1">
        {switches.map(({ key, label, hint, Icon }) => {
          const on = s[key];
          return (
            <li key={key}>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-describedby={`${id}-${key}`}
                onClick={() => setA11y({ [key]: !on })}
                className={cn(
                  "flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors",
                  on ? "bg-[#E8F5E9]" : "hover:bg-[#F4F7F2]",
                  focusRing,
                )}
              >
                <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", on ? "bg-[#105D1D] text-white" : "bg-gray-100 text-[#1C4226]")} aria-hidden="true">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-[#0E2414]">{label}</span>
                  <span id={`${id}-${key}`} className="block text-xs leading-snug text-gray-600">{hint}</span>
                </span>
                <span aria-hidden="true" className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", on ? "bg-[#117F21]" : "bg-gray-400")}>
                  <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left]", on ? "left-[18px]" : "left-0.5")} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={resetA11y}
        disabled={!changed}
        className={cn(
          "flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-[#105D1D]/30 text-sm font-bold text-[#105D1D] transition-colors hover:bg-[#E8F5E9] disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-500 disabled:hover:bg-transparent",
          focusRing,
        )}
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset to default
      </button>
    </div>
  );
}

/**
 * "Accessibility" button for the top utility bar (beside the language picker), on every page.
 * Disclosure: opens a small panel; Escape or a click outside closes it and focus returns to the button.
 */
export default function A11yMenu() {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const s = useA11y();
  const active = JSON.stringify(s) !== JSON.stringify(A11Y_DEFAULTS);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      btn.current?.focus();
    };
    const onFocus = (e: FocusEvent) => e.target instanceof Node && !wrap.current?.contains(e.target) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative">
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls="a11y-panel"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex min-h-7 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#FFD84D]",
          open ? "border-[#F4D27A] bg-white text-[#105D1D]" : "border-white/25 text-white hover:border-[#F4D27A] hover:bg-white/10",
        )}
      >
        <Accessibility className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Accessibility</span>
        {active && <span className="h-1.5 w-1.5 rounded-full bg-[#F4D27A]" aria-hidden="true" />}
        <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="a11y-panel"
            role="group"
            aria-label="Accessibility settings"
            initial={{ opacity: 0, y: reduce ? 0 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -6 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-full z-[70] mt-2 max-h-[calc(100vh-5rem)] w-[min(21rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl bg-white text-gray-800 shadow-[0_24px_60px_-20px_rgba(17,66,26,0.55)] ring-1 ring-black/10"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-[#11421A] to-[#14892A] px-4 py-3 text-white">
              <div aria-hidden="true" className="absolute -right-6 -top-10 h-28 w-28 rounded-full bg-[#CB9615]/30 blur-2xl" />
              <p className="relative text-sm font-bold">Accessibility</p>
              <p className="relative mt-0.5 text-xs text-white/85">Saved on this device for every page.</p>
            </div>
            <A11yOptions className="p-3" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
