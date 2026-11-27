import { Button } from "@/components/ui/button";

/**
 * Static pagination control. Purely visual for now — wire up to real
 * page/limit query params once the `/posts` and `/events` endpoints
 * support pagination.
 */
export function PaginationStub({ page = 1 }: { page?: number }) {
  return (
    <div className="mt-10 flex items-center justify-center gap-2">
      <Button variant="outline" size="sm" disabled={page <= 1}>
        Sebelumnya
      </Button>
      <span className="px-3 text-sm text-muted-foreground">
        Halaman {page}
      </span>
      <Button variant="outline" size="sm">
        Berikutnya
      </Button>
    </div>
  );
}
