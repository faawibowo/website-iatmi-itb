"use client";

import { motion, type Variants } from "framer-motion";
import { Network, GraduationCap, HardHat, Briefcase } from "lucide-react";
import { FeatureCard } from "@/components/shared/feature-card";

const features = [
  {
    icon: Network,
    title: "Jaringan Profesional",
    description:
      "Terhubung dengan alumni dan praktisi migas dari berbagai perusahaan nasional maupun internasional lewat kegiatan IATMI.",
  },
  {
    icon: GraduationCap,
    title: "Pengembangan Skill Teknis",
    description:
      "Ikuti workshop dan pelatihan yang mempertajam kompetensi keteknikan perminyakan di luar materi perkuliahan.",
  },
  {
    icon: HardHat,
    title: "Kegiatan Lapangan",
    description:
      "Kesempatan field trip langsung ke lapangan operasi migas untuk melihat penerapan teori di dunia nyata.",
  },
  {
    icon: Briefcase,
    title: "Karier di Industri Energi",
    description:
      "Akses informasi rekrutmen, sesi berbagi karier, dan bimbingan dari senior yang telah berkecimpung di industri.",
  },
];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

export function WhyJoin() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-secondary">
          Mengapa Bergabung
        </p>
        <h2 className="mt-1 font-display text-2xl italic text-neutral-dark sm:text-3xl">
          Kenapa Bergabung dengan IATMI SM ITB?
        </h2>
        <p className="mt-3 text-muted-foreground">
          Lebih dari sekadar organisasi mahasiswa — IATMI SM ITB adalah ruang
          bertumbuh menuju karier di industri energi.
        </p>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {features.map((feature) => (
          <FeatureCard key={feature.title} {...feature} />
        ))}
      </motion.div>
    </section>
  );
}
