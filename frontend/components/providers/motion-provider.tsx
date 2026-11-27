"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Applies `prefers-reduced-motion` handling to every framer-motion
 * animation in the app: `reducedMotion="user"` makes framer-motion swap
 * transform-based animations (fade/slide/scale) for opacity-only crossfades
 * whenever the OS-level "reduce motion" setting is on, without each
 * component having to check `useReducedMotion()` itself.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
