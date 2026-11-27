"use client";

import { motion, type Variants } from "framer-motion";
import { Users, CalendarCheck, Award, Layers } from "lucide-react";
import { StatCounter } from "@/components/shared/stat-counter";

// Illustrative placeholder figures consistent with a student organization's
// scale — not sourced from any IATMI SM ITB record. Swap for real numbers
// (e.g. from a future /stats endpoint) when available.
const stats = [
  { icon: Users, value: 150, suffix: "+", label: "Anggota Aktif" },
  { icon: CalendarCheck, value: 20, suffix: "+", label: "Kegiatan per Tahun" },
  { icon: Award, value: 15, suffix: "", label: "Tahun Berdiri" },
  { icon: Layers, value: 4, suffix: "", label: "Divisi Kepengurusan" },
];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export function StatsStrip() {
  return (
    <section className="border-y border-border bg-neutral-light">
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-12 sm:px-6 md:grid-cols-4 md:gap-4"
      >
        {stats.map((stat) => (
          <motion.div
            key={stat.label}
            variants={item}
            className="flex flex-col items-center gap-2 text-center"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <stat.icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="font-display text-3xl italic text-primary sm:text-4xl">
              <StatCounter value={stat.value} suffix={stat.suffix} />
            </p>
            <p className="text-xs font-medium text-muted-foreground sm:text-sm">
              {stat.label}
            </p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
