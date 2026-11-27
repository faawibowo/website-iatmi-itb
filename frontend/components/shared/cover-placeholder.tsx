import { cn } from "@/lib/utils";
import { Calendar, ImageIcon, Newspaper } from "lucide-react";
import type { PostType } from "@/lib/types";

const iconByType: Record<PostType, typeof Calendar> = {
  EVENT: Calendar,
  ARTICLE: Newspaper,
  IMAGE: ImageIcon,
};

/**
 * Placeholder cover used in place of real uploaded media (PostMedia.url).
 * Renders a brand-gradient block with a type icon so card/detail layouts
 * look finished before real images come from the backend/media module.
 */
export function CoverPlaceholder({
  type = "ARTICLE",
  className,
}: {
  type?: PostType;
  className?: string;
}) {
  const Icon = iconByType[type];
  return (
    <div
      className={cn(
        "flex items-center justify-center bg-gradient-to-br from-gradient-from via-gradient-via to-gradient-to",
        className
      )}
    >
      <Icon className="h-10 w-10 text-white/80" aria-hidden="true" />
    </div>
  );
}
