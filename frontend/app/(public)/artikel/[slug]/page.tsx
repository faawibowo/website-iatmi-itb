import { notFound } from "next/navigation";
import { CalendarDays, Clock } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { AuthorByline } from "@/components/shared/author-byline";
import { ShareButtons } from "@/components/shared/share-buttons";
import { ArticleCard } from "@/components/shared/article-card";
import { PostCover } from "@/components/shared/post-cover";
import { MediaGallery } from "@/components/shared/media-gallery";
import { fetchPostBySlug, fetchPosts } from "@/lib/public-api";
import { apiPostToPost } from "@/lib/api-types";
import { estimateReadingTime } from "@/lib/utils";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function ArtikelDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const apiPost = await fetchPostBySlug(params.slug);

  // IMAGE-type gallery posts (event documentation, etc.) are shown from
  // this same route since there's no separate /galeri section — they just
  // render as a full media grid instead of a single cover + article body.
  if (!apiPost || (apiPost.type !== "ARTICLE" && apiPost.type !== "IMAGE")) {
    notFound();
  }

  const post = apiPostToPost(apiPost);
  const isGallery = post.type === "IMAGE";
  // For a regular article with more than one image, show the rest below the
  // body instead of repeating the cover photo.
  const galleryMedia = isGallery ? post.media : post.media.slice(1);
  const readingMinutes = estimateReadingTime(post.content);

  const sameTypePosts = await fetchPosts(post.type);
  const relatedPosts = sameTypePosts
    .filter((p) => p.slug !== post.slug)
    .map(apiPostToPost)
    .filter((p) => p.publishedAt)
    .sort(
      (a, b) =>
        new Date(b.publishedAt as string).getTime() -
        new Date(a.publishedAt as string).getTime()
    )
    .slice(0, 3);

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Breadcrumbs
        items={[{ label: "Artikel", href: "/artikel" }, { label: post.title }]}
      />

      {!isGallery ? (
        <PostCover
          media={post.media}
          type={post.type}
          alt={post.title}
          className="h-56 w-full rounded-xl sm:h-72"
          priority
        />
      ) : null}

      <div className="mt-6 space-y-4">
        <h1 className="font-display text-3xl italic text-neutral-dark sm:text-4xl">
          {post.title}
        </h1>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {post.publishedAt ? (
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              <span>{formatDate(post.publishedAt)}</span>
            </div>
          ) : null}
          {!isGallery ? (
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>{readingMinutes} menit baca</span>
            </div>
          ) : null}
        </div>

        <AuthorByline
          name={post.author.name}
          avatarUrl={post.author.avatarUrl}
          division={post.author.division}
        />

        <div className="prose prose-neutral max-w-none whitespace-pre-line pt-4 text-neutral-dark/90">
          {post.content}
        </div>

        {galleryMedia.length > 0 ? (
          <div className="space-y-3 pt-4">
            {isGallery ? (
              <h2 className="font-display text-xl italic text-neutral-dark">
                Galeri
              </h2>
            ) : null}
            <MediaGallery media={galleryMedia} altPrefix={post.title} />
          </div>
        ) : null}

        <div className="pt-4">
          <ShareButtons title={post.title} path={`/artikel/${post.slug}`} />
        </div>
      </div>

      {relatedPosts.length > 0 ? (
        <div className="mt-14 border-t border-border pt-10">
          <h2 className="mb-6 font-display text-xl italic text-neutral-dark">
            {isGallery ? "Galeri Lainnya" : "Artikel Terkait"}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedPosts.map((related, index) => (
              <ArticleCard key={related.id} post={related} index={index} />
            ))}
          </div>
        </div>
      ) : null}
    </article>
  );
}
