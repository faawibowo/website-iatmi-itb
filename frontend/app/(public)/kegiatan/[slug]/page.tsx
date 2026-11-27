import { notFound } from "next/navigation";
import { CalendarDays, MapPin } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ShareButtons } from "@/components/shared/share-buttons";
import { EventCard } from "@/components/shared/event-card";
import { PostCover } from "@/components/shared/post-cover";
import { MediaGallery } from "@/components/shared/media-gallery";
import { EventStatusBadge } from "@/components/shared/status-badge";
import { fetchEventBySlug, fetchEvents } from "@/lib/public-api";
import { apiEventItemToPost } from "@/lib/api-types";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function EventDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const [item, allEvents] = await Promise.all([
    fetchEventBySlug(params.slug),
    fetchEvents(),
  ]);

  if (!item) {
    notFound();
  }

  const post = item.post;
  // The rest of the gallery, beyond the cover already shown above — avoids
  // rendering the same photo twice when a post has more than one image.
  const galleryMedia = post.media.slice(1);

  const relatedEvents = allEvents
    .filter((e) => e.post.slug !== params.slug)
    .sort(
      (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    )
    .slice(0, 3)
    .map(apiEventItemToPost);

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Breadcrumbs
        items={[{ label: "Kegiatan", href: "/kegiatan" }, { label: post.title }]}
      />

      <PostCover
        media={post.media}
        type="EVENT"
        alt={post.title}
        className="h-56 w-full rounded-xl sm:h-72"
        priority
      />

      <div className="mt-6 space-y-4">
        <EventStatusBadge status={item.status} />
        <h1 className="font-display text-3xl italic text-neutral-dark sm:text-4xl">
          {post.title}
        </h1>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4" />
            <span>{formatDate(item.startDate)}</span>
          </div>
          {item.location ? (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span>{item.location}</span>
            </div>
          ) : null}
        </div>

        <div className="prose prose-neutral max-w-none whitespace-pre-line pt-4 text-neutral-dark/90">
          {post.content}
        </div>

        {galleryMedia.length > 0 ? (
          <div className="space-y-3 pt-4">
            <h2 className="font-display text-xl italic text-neutral-dark">
              Galeri
            </h2>
            <MediaGallery media={galleryMedia} altPrefix={post.title} />
          </div>
        ) : null}

        <div className="pt-4">
          <ShareButtons title={post.title} path={`/kegiatan/${post.slug}`} />
        </div>
      </div>

      {relatedEvents.length > 0 ? (
        <div className="mt-14 border-t border-border pt-10">
          <h2 className="mb-6 font-display text-xl italic text-neutral-dark">
            Kegiatan Terkait
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedEvents.map((related, index) => (
              <EventCard key={related.id} post={related} index={index} />
            ))}
          </div>
        </div>
      ) : null}
    </article>
  );
}
