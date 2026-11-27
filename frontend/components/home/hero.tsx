"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const SLIDES = [
  { src: "/hero/hero-refinery.jpg", alt: "Kilang pengolahan minyak dan gas" },
  { src: "/hero/hero-platform.jpeg", alt: "Platform produksi minyak lepas pantai" },
  { src: "/hero/hero-offshore-briefing.jpg", alt: "Briefing tim di anjungan migas" },
  { src: "/hero/hero-lab.jpg", alt: "Praktikum laboratorium Teknik Perminyakan" },
];

const AUTOPLAY_MS = 6000;

const slideVariants: Variants = {
  enter: (direction: number) => ({ x: direction > 0 ? "100%" : "-100%" }),
  center: { x: 0 },
  exit: (direction: number) => ({ x: direction > 0 ? "-100%" : "100%" }),
};

const container: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.05,
    },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export function Hero() {
  const [[active, direction], setSlide] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (paused || reducedMotion) return;
    const id = setInterval(() => {
      setSlide(([i]) => [(i + 1) % SLIDES.length, 1]);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, reducedMotion]);

  // Next/prev always slide in their intended direction, wraparound included.
  function advance(dir: 1 | -1) {
    setSlide(([i]) => [((i + dir) % SLIDES.length + SLIDES.length) % SLIDES.length, dir]);
  }

  function goTo(index: number) {
    setSlide(([i]) => [index, index >= i ? 1 : -1]);
  }

  return (
    <section
      className="relative overflow-hidden bg-primary"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background photo carousel — slides in from the direction of travel */}
      <div className="absolute inset-0 overflow-hidden">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={active}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: reducedMotion ? 0 : 0.7, ease: [0.32, 0.72, 0, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={SLIDES[active].src}
              alt={SLIDES[active].alt}
              fill
              priority={active === 0}
              className="object-cover opacity-40"
              sizes="100vw"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Gradient wash over the dimmed photo. No mix-blend-multiply here —
          multiply always darkens toward black, which was crushing the
          lighter teal/blue end of the gradient into invisibility over the
          dark navy backdrop. Plain alpha compositing keeps the true hues. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-gradient-from via-gradient-via to-gradient-to opacity-70" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-secondary/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-maroon/20 blur-3xl" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 py-20 text-center sm:px-6 md:py-28"
      >
        <motion.div
          variants={item}
          className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium text-white backdrop-blur"
        >
          <Sparkles className="h-4 w-4 text-secondary" />
          Ikatan Ahli Teknik Perminyakan Indonesia
        </motion.div>

        <motion.h1
          variants={item}
          className="max-w-3xl font-display text-4xl italic leading-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] sm:text-5xl md:text-6xl"
        >
          Membangun Insinyur Perminyakan Masa Depan
        </motion.h1>

        <motion.p
          variants={item}
          className="max-w-xl text-base text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.4)] sm:text-lg"
        >
          IATMI SM ITB menghubungkan mahasiswa Teknik Perminyakan dengan
          industri energi melalui kegiatan, wawasan, dan jaringan profesional.
        </motion.p>

        <motion.div
          variants={item}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <Button
            asChild
            size="lg"
            className="bg-secondary text-secondary-foreground transition-transform duration-200 hover:scale-105 hover:bg-secondary/90"
          >
            <Link href="/kegiatan">
              Lihat Kegiatan
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/40 bg-white/10 text-white transition-transform duration-200 hover:scale-105 hover:bg-white/20 hover:text-white"
          >
            <Link href="/artikel">Baca Artikel</Link>
          </Button>
        </motion.div>

        <motion.div
          variants={item}
          className="mt-4 flex items-center gap-3 rounded-2xl bg-white/10 px-5 py-3 backdrop-blur"
        >
          <Image
            src="/logo/logo-full-color.jpeg"
            alt="Logo IATMI SM ITB"
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-cover"
          />
          <Badge className="bg-white/90 text-primary hover:bg-white">
            SM ITB
          </Badge>
          <span className="text-sm text-white/80">
            Seksi Mahasiswa Institut Teknologi Bandung
          </span>
        </motion.div>
      </motion.div>

      {/* Carousel controls: round nav arrows + dot indicators, per CLAUDE.md
          section 6's "panah navigasi bulat" hero pattern. */}
      <button
        type="button"
        aria-label="Foto sebelumnya"
        onClick={() => advance(-1)}
        className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/30 sm:left-6"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        aria-label="Foto berikutnya"
        onClick={() => advance(1)}
        className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/30 sm:right-6"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
        {SLIDES.map((slide, index) => (
          <button
            key={slide.src}
            type="button"
            aria-label={`Ke foto ${index + 1}`}
            onClick={() => goTo(index)}
            className={cn(
              "h-1.5 rounded-full transition-all",
              index === active ? "w-6 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"
            )}
          />
        ))}
      </div>
    </section>
  );
}
