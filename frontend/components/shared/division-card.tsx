"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
};

/**
 * Division/structure showcase card for the homepage. `tag` is a short
 * gradient chip (CLAUDE.md section 6's "Batch 1.0"-style badge pattern)
 * used here to label each division rather than a campaign batch number.
 */
export function DivisionCard({
  icon: Icon,
  name,
  description,
  tag,
}: {
  icon: LucideIcon;
  name: string;
  description: string;
  tag?: string;
}) {
  return (
    <motion.div
      variants={item}
      whileHover={{ y: -4 }}
      className="flex min-w-[240px] flex-1 flex-col gap-3 rounded-2xl border border-border bg-background p-6 shadow-sm transition-shadow duration-300 hover:shadow-lg"
    >
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        {tag ? (
          <Badge className="border-0 bg-gradient-to-r from-gradient-from via-gradient-via to-gradient-to text-white">
            {tag}
          </Badge>
        ) : null}
      </div>
      <h3 className="font-display text-lg italic text-neutral-dark">{name}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </motion.div>
  );
}
