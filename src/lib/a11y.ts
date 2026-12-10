"use client";

import { useSyncExternalStore } from "react";

import { A11Y_CLASS, A11Y_DEFAULTS, A11Y_KEY, type A11ySettings } from "@/lib/a11y-config";

export { A11Y_DEFAULTS, type A11ySettings, type TextSize } from "@/lib/a11y-config";

let current: A11ySettings = A11Y_DEFAULTS;
let loaded = false;
const listeners = new Set<() => void>();

function load(): A11ySettings {
  if (loaded || typeof window === "undefined") return current;
  loaded = true;
  try {
    const saved = JSON.parse(window.localStorage.getItem(A11Y_KEY) || "{}") as Partial<A11ySettings>;
    current = {
      ...A11Y_DEFAULTS,
      ...Object.fromEntries(Object.keys(A11Y_CLASS).map((k) => [k, saved[k as keyof typeof A11Y_CLASS] === true])),
      text: saved.text === 115 || saved.text === 130 ? saved.text : 100,
    };
  } catch {
    /* storage unavailable: defaults */
  }
  return current;
}

function apply(s: A11ySettings) {
  const c = document.documentElement.classList;
  for (const [k, cls] of Object.entries(A11Y_CLASS)) c.toggle(cls, s[k as keyof typeof A11Y_CLASS]);
  c.toggle("a11y-text-115", s.text === 115);
  c.toggle("a11y-text-130", s.text === 130);
}

export function setA11y(patch: Partial<A11ySettings>) {
  current = { ...load(), ...patch };
  apply(current);
  try {
    window.localStorage.setItem(A11Y_KEY, JSON.stringify(current));
  } catch {
    /* storage unavailable: applies for this page only */
  }
  listeners.forEach((l) => l());
}

export const resetA11y = () => setA11y(A11Y_DEFAULTS);

/** Puts the saved classes back on <html> after mount, in case React rebuilt it on load and cleared them. */
export const restoreA11y = () => apply(load());

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Current settings. Defaults on the server and during hydration; the saved ones right after. */
export function useA11y(): A11ySettings {
  return useSyncExternalStore(subscribe, load, () => A11Y_DEFAULTS);
}
