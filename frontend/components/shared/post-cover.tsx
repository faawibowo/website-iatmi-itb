import Image from "next/image";
import { CoverPlaceholder } from "@/components/shared/cover-placeholder";
import type { PostType } from "@/lib/types";
import { cn, resolveMediaUrl } from "@/lib/utils";

interface MediaLike {
  url: string;
}

/**
 * Cover image for a post's card/detail view. Renders the first PostMedia
 * entry (post.media[0].url) via next/image when present, falling back to
 * the brand-gradient CoverPlaceholder when the post has no uploaded media
 * yet (e.g. drafts, or seed data created before the media module existed).
 */
export function PostCover({
  media,
  type,
  alt,
  className,
  imageClassName,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  priority = false,
}: {
  media?: MediaLike[] | null;
  type: PostType;
  alt: string;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const url = media?.[0]?.url;

  if (!url) {
    return <CoverPlaceholder type={type} className={className} />;
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        src={resolveMediaUrl(url)}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", imageClassName)}
      />
    </div>
  );
}
