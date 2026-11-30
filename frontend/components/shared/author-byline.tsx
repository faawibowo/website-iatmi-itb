import { User } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { resolveMediaUrl } from "@/lib/utils";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/**
 * Author byline card for article detail pages: avatar + name + division.
 * `division` is optional because the public `/posts` API's `author` field
 * currently only returns `{ id, name, avatarUrl }` (see lib/api-types.ts) —
 * no division — so this renders a generic "Anggota IATMI SM ITB" line
 * whenever it isn't supplied, rather than guessing.
 */
export function AuthorByline({
  name,
  avatarUrl,
  division,
}: {
  name: string;
  avatarUrl?: string | null;
  division?: string | null;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-neutral-light/60 px-4 py-3">
      <Avatar className="h-10 w-10">
        {avatarUrl ? <AvatarImage src={resolveMediaUrl(avatarUrl)} alt={name} /> : null}
        <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
          {initials(name) || <User className="h-4 w-4" />}
        </AvatarFallback>
      </Avatar>
      <div className="leading-tight">
        <p className="text-sm font-semibold text-neutral-dark">{name}</p>
        <p className="text-xs text-muted-foreground">
          {division ?? "Anggota IATMI SM ITB"}
        </p>
      </div>
    </div>
  );
}
