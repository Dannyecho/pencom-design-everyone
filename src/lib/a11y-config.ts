/* Shared by the root layout (server) and src/lib/a11y.ts (client): keep free of React. */

/**
 * Reader's accessibility settings (top-bar "Accessibility" panel, and the same controls in the phone menu).
 * Saved in localStorage `pencom:a11y` and applied as classes on <html>; the CSS is in globals.css.
 * The root layout applies the saved classes before paint (A11Y_BOOT), so a reload does not flash.
 */
export type TextSize = 100 | 115 | 130;
export interface A11ySettings {
  text: TextSize;
  contrast: boolean;
  underline: boolean;
  spacing: boolean;
  motion: boolean; // true = reduce motion
  cursor: boolean;
}

export const A11Y_KEY = "pencom:a11y";
export const A11Y_DEFAULTS: A11ySettings = { text: 100, contrast: false, underline: false, spacing: false, motion: false, cursor: false };

/** Class on <html> for each switch. */
export const A11Y_CLASS = {
  contrast: "a11y-contrast",
  underline: "a11y-underline",
  spacing: "a11y-spacing",
  motion: "a11y-motion",
  cursor: "a11y-cursor",
} as const;

/** Inline script for <head>: same logic as apply(), run before paint. Keep the two in step. */
export const A11Y_BOOT = `try{var s=JSON.parse(localStorage.getItem("${A11Y_KEY}")||"{}"),c=document.documentElement.classList;${Object.entries(A11Y_CLASS)
  .map(([k, cls]) => `s.${k}&&c.add("${cls}");`)
  .join("")}(s.text===115||s.text===130)&&c.add("a11y-text-"+s.text)}catch(e){}`;
