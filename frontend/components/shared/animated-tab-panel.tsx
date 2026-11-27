"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Wraps a TabsContent panel's children in a small crossfade so switching
 * filters (e.g. current/upcoming/past on /kegiatan) doesn't just hard-cut.
 * Radix Tabs unmounts inactive panels by default, so the enter animation
 * below replays naturally every time a panel becomes active.
 */
export function AnimatedTabPanel({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
