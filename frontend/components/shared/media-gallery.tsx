import Image from "next/image";
import { resolveMediaUrl } from "@/lib/utils";

interface MediaLike {
  id: string;
  url: string;
}

/**
 * Simple responsive gallery grid for posts with multiple PostMedia entries
 * (e.g. IMAGE-type gallery posts, or EVENT/ARTICLE posts with extra photos
 * beyond the cover). Renders every entry passed in, not just the first.
 */
export function MediaGallery({
  media,
  altPrefix = "Galeri",
}: {
  media: MediaLike[];
  altPrefix?: string;
}) {
  if (media.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {media.map((item, index) => (
        <div
          key={item.id}
          className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg"
        >
          <Image
            src={resolveMediaUrl(item.url)}
            alt={`${altPrefix} ${index + 1}`}
            fill
            sizes="(min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      ))}
    </div>
  );
}
