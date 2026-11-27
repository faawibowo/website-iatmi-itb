import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { EvaluationStatus, EventStatus, PostStatus } from "@/lib/types";

const postStatusStyles: Record<PostStatus, string> = {
  PUBLISHED: "bg-success/15 text-success border-success/30",
  DRAFT: "bg-warning/15 text-warning border-warning/30",
  ARCHIVED: "bg-muted text-muted-foreground border-border",
};

const postStatusLabel: Record<PostStatus, string> = {
  PUBLISHED: "Published",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

export function PostStatusBadge({ status }: { status: PostStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", postStatusStyles[status])}
    >
      {postStatusLabel[status]}
    </Badge>
  );
}

const eventStatusStyles: Record<EventStatus, string> = {
  current: "bg-success/15 text-success border-success/30",
  upcoming: "bg-secondary/20 text-secondary-foreground border-secondary/40",
  past: "bg-muted text-muted-foreground border-border",
};

const eventStatusLabel: Record<EventStatus, string> = {
  current: "Berlangsung",
  upcoming: "Akan Datang",
  past: "Selesai",
};

export function EventStatusBadge({ status }: { status: EventStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", eventStatusStyles[status])}
    >
      {eventStatusLabel[status]}
    </Badge>
  );
}

const evaluationStatusStyles: Record<EvaluationStatus, string> = {
  SUBMITTED: "bg-success/15 text-success border-success/30",
  DRAFT: "bg-warning/15 text-warning border-warning/30",
};

export function EvaluationStatusBadge({
  status,
}: {
  status: EvaluationStatus;
}) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", evaluationStatusStyles[status])}
    >
      {status === "SUBMITTED" ? "Submitted" : "Draft"}
    </Badge>
  );
}
