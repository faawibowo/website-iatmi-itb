// TODO(lead): ganti PaginationStub dengan pagination asli (?page=&limit= dari backend) — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Lead) → "Pagination".
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { KegiatanExplorer } from "@/components/kegiatan/kegiatan-explorer";
import { PaginationStub } from "@/components/shared/pagination-stub";
import { fetchEvents } from "@/lib/public-api";
import { apiEventItemToPost } from "@/lib/api-types";
import type { EventStatus } from "@/lib/types";

export default async function KegiatanPage() {
  // Tabs render all three panels up front (Radix Tabs just toggles
  // visibility client-side), so fetch each status from GET /events?status=
  // in parallel rather than per click.
  const [current, upcoming, past] = await Promise.all([
    fetchEvents("current"),
    fetchEvents("upcoming"),
    fetchEvents("past"),
  ]);

  const eventsByStatus: Record<EventStatus, ReturnType<typeof apiEventItemToPost>[]> = {
    current: current.map(apiEventItemToPost),
    upcoming: upcoming.map(apiEventItemToPost),
    past: past.map(apiEventItemToPost),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Breadcrumbs items={[{ label: "Kegiatan" }]} />

      <div className="mb-8 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-secondary">
          Kegiatan
        </p>
        <h1 className="mt-1 font-display text-3xl italic text-neutral-dark sm:text-4xl">
          Kegiatan IATMI SM ITB
        </h1>
        <p className="mt-3 text-muted-foreground">
          Ikuti rangkaian kegiatan IATMI SM ITB, mulai dari yang sedang
          berlangsung hingga yang telah terlaksana.
        </p>
      </div>

      <KegiatanExplorer eventsByStatus={eventsByStatus} />

      <PaginationStub />
    </div>
  );
}
