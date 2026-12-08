"use client";

import { useEffect } from "react";

/**
 * WCAG 2.4.11 Focus Not Obscured: the fixed header, the updates strip and sticky section bars can cover an element
 * the reader tabs to (mostly when tabbing backwards). After the browser has scrolled the focused element into view,
 * this measures the bars stuck at the top and bottom of the window and scrolls just enough to show the element.
 * Bars are found by computed position (fixed or sticky), wide (over half the window) and short (under 40 % of it),
 * so dialogs and drawers are never counted. Nothing runs for mouse clicks (only :focus-visible focus).
 */
export default function FocusGuard() {
  useEffect(() => {
    const GAP = 12;
    const onFocus = (e: FocusEvent) => {
      const el = e.target;
      if (!(el instanceof HTMLElement) || el === document.body || el.id === "main-content") return;
      if (!el.matches(":focus-visible")) return;
      // A second pass catches a sticky bar that only sticks once the first scroll has moved the page.
      const check = (pass: number) => {
        const vh = window.innerHeight;
        const vw = document.documentElement.clientWidth;
        let top = 0;
        let bottom = vh;
        for (const bar of document.querySelectorAll<HTMLElement>('header, nav, [class*="fixed"], [class*="sticky"]')) {
          const pos = getComputedStyle(bar).position;
          if (pos !== "fixed" && pos !== "sticky") continue;
          if (bar.contains(el)) return; // focus is inside a bar: it is visible by definition
          const r = bar.getBoundingClientRect();
          if (r.width < vw * 0.5 || r.height === 0 || r.height > vh * 0.4) continue;
          if (r.top <= 1 + top && r.bottom > top && r.top < vh / 2) top = Math.max(top, r.bottom);
          else if (r.bottom >= vh - 1 && r.top > vh / 2) bottom = Math.min(bottom, r.top);
        }
        const r = el.getBoundingClientRect();
        let dy = 0;
        if (r.top < top) dy = r.top - top - GAP;
        else if (r.bottom > bottom && r.height < bottom - top) dy = r.bottom - bottom + GAP;
        if (!dy) return;
        window.scrollBy({ top: dy, behavior: "instant" });
        if (pass < 2) requestAnimationFrame(() => check(pass + 1));
      };
      requestAnimationFrame(() => check(1));
    };
    document.addEventListener("focusin", onFocus);
    return () => document.removeEventListener("focusin", onFocus);
  }, []);
  return null;
}
