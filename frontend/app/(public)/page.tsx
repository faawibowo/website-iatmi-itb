import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { StatsStrip } from "@/components/home/stats-strip";
import { WhyJoin } from "@/components/home/why-join";
import { DivisionsShowcase } from "@/components/home/divisions-showcase";
import { CtaBanner } from "@/components/home/cta-banner";
import { EventCard } from "@/components/shared/event-card";
import { ArticleCard } from "@/components/shared/article-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { fetchEvents, fetchPosts } from "@/lib/public-api";
import { apiEventItemToPost, apiPostToPost } from "@/lib/api-types";

export default async function HomePage() {
  const [upcomingRaw, currentRaw, articlesRaw] = await Promise.all([
    fetchEvents("upcoming"),
    fetchEvents("current"),
    fetchPosts("ARTICLE"),
  ]);

  const upcomingEvents = [...upcomingRaw]
    .sort(
      (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    )
    .slice(0, 3)
    .map(apiEventItemToPost);

  const currentEvents = currentRaw.map(apiEventItemToPost);

  const latestArticles = [...articlesRaw]
    .filter((p) => p.publishedAt)
    .sort(
      (a, b) =>
        new Date(b.publishedAt as string).getTime() -
        new Date(a.publishedAt as string).getTime()
    )
    .slice(0, 3)
    .map(apiPostToPost);

  return (
    <>
      <Hero />

      <StatsStrip />

      {currentEvents.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-secondary">
                Sedang Berlangsung
              </p>
              <h2 className="font-display text-2xl italic text-neutral-dark sm:text-3xl">
                Kegiatan Terkini
              </h2>
            </div>
            <Button asChild variant="ghost" className="hidden sm:inline-flex">
              <Link href="/kegiatan">
                Lihat Semua
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {currentEvents.map((post, index) => (
              <EventCard key={post.id} post={post} status="current" index={index} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-secondary">
              Agenda
            </p>
            <h2 className="font-display text-2xl italic text-neutral-dark sm:text-3xl">
              Kegiatan Mendatang
            </h2>
          </div>
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href="/kegiatan">
              Lihat Semua
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {upcomingEvents.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingEvents.map((post, index) => (
              <EventCard key={post.id} post={post} status="upcoming" index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Belum ada kegiatan mendatang"
            description="Nantikan pengumuman kegiatan IATMI SM ITB berikutnya."
          />
        )}
      </section>

      <WhyJoin />

      <DivisionsShowcase />

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-secondary">
              Wawasan
            </p>
            <h2 className="font-display text-2xl italic text-neutral-dark sm:text-3xl">
              Artikel Terbaru
            </h2>
          </div>
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href="/artikel">
              Lihat Semua
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {latestArticles.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestArticles.map((post, index) => (
              <ArticleCard key={post.id} post={post} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Belum ada artikel"
            description="Artikel terbaru akan tampil di sini setelah dipublikasikan."
          />
        )}
      </section>

      <CtaBanner />
    </>
  );
}
