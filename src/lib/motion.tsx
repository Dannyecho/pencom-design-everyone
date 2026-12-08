"use client";

import type { ComponentProps } from "react";
import { MotionConfig as FramerMotionConfig, useReducedMotion as useOsReducedMotion } from "framer-motion";
import { useA11y } from "@/lib/a11y";

/**
 * Use these instead of framer-motion's own: they also honour the "Reduce motion" switch in the Accessibility panel,
 * not only the operating system setting. Count-ups, sliders, the updates strip and reveals all read them.
 */
export function useReducedMotion(): boolean {
  const os = useOsReducedMotion();
  const { motion } = useA11y();
  return !!os || motion;
}

export function MotionConfig({ reducedMotion, ...rest }: ComponentProps<typeof FramerMotionConfig>) {
  const { motion } = useA11y();
  return <FramerMotionConfig reducedMotion={motion ? "always" : reducedMotion} {...rest} />;
}
