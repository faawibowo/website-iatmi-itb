"use client";

import { motion } from "framer-motion";
import { Mail, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InstagramIcon } from "@/components/layout/social-icons";

/**
 * Full-width gradient "campaign style" banner (CLAUDE.md section 6) inviting
 * visitors to follow social media / reach out — the site's other gradient
 * treatment is currently confined to the hero, so this extends it to a
 * second section as the brief asks for.
 */
export function CtaBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-gradient-from via-gradient-via to-gradient-to">
      {/* No mix-blend-multiply overlay here — this section's background is
          the pure gradient itself (no photo to dim), so a multiply layer
          only muddies the lighter teal/blue end for no benefit. */}
      <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-secondary/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative mx-auto flex max-w-4xl flex-col items-center gap-5 px-4 py-16 text-center sm:px-6"
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium text-white backdrop-blur">
          #SimfoniKarya
        </span>
        <h2 className="max-w-xl font-display text-2xl italic leading-tight text-white sm:text-3xl">
          Mau Ikut Bertumbuh Bersama IATMI SM ITB?
        </h2>
        <p className="max-w-lg text-sm text-white/85 sm:text-base">
          Pantau kegiatan terbaru, kesempatan berkarya, dan cerita anggota
          IATMI SM ITB lewat media sosial kami — atau hubungi kami langsung
          untuk kolaborasi.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            asChild
            size="lg"
            className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
          >
            <a href="https://instagram.com" target="_blank" rel="noreferrer">
              <InstagramIcon className="mr-1 h-4 w-4" />
              Ikuti Instagram
            </a>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            <a href="mailto:contact@iatmi-sm-itb.org">
              <Mail className="mr-1 h-4 w-4" />
              Hubungi Kami
              <ArrowRight className="ml-1 h-4 w-4" />
            </a>
          </Button>
        </div>
      </motion.div>
    </section>
  );
}
