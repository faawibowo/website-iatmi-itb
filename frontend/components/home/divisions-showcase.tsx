// TODO(lead): ambil data dari GET /divisions (publik setelah tugas Nafian) — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Lead) → "Divisi di home".
"use client";

import { motion, type Variants } from "framer-motion";
import { Crown, Megaphone, Handshake, UsersRound } from "lucide-react";
import { DivisionCard } from "@/components/shared/division-card";

// Mirrors the divisions seeded on the backend (see
// backend/prisma/seed.ts + seed-demo.ts: "Pengurus Inti", "Media & Kreatif",
// "Eksternal", "HR"). There's no public /divisions endpoint yet, so names
// are hardcoded here and descriptions are short illustrative copy.
const divisions = [
  {
    icon: Crown,
    name: "Pengurus Inti",
    tag: "Leadership",
    description:
      "Mengoordinasikan arah kebijakan organisasi, program kerja, dan sinergi antar divisi.",
  },
  {
    icon: Megaphone,
    name: "Media & Kreatif",
    tag: "Konten",
    description:
      "Mengelola konten, publikasi, dan dokumentasi visual seluruh kegiatan IATMI SM ITB.",
  },
  {
    icon: Handshake,
    name: "Eksternal",
    tag: "Kerja Sama",
    description:
      "Menjalin kerja sama dengan perusahaan migas, alumni, dan organisasi mahasiswa lain.",
  },
  {
    icon: UsersRound,
    name: "HR",
    tag: "SDM",
    description:
      "Mengelola pengembangan anggota, evaluasi kinerja, dan keharmonisan internal organisasi.",
  },
];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

export function DivisionsShowcase() {
  return (
    <section className="bg-neutral-light">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-secondary">
            Struktur Organisasi
          </p>
          <h2 className="mt-1 font-display text-2xl italic text-neutral-dark sm:text-3xl">
            Divisi di IATMI SM ITB
          </h2>
          <p className="mt-3 text-muted-foreground">
            Empat divisi yang menjalankan roda organisasi, masing-masing
            dengan fokus dan tanggung jawabnya sendiri.
          </p>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="flex flex-wrap gap-5"
        >
          {divisions.map((division) => (
            <DivisionCard key={division.name} {...division} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
