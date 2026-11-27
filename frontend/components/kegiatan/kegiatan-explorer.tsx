"use client";

import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EventCard } from "@/components/shared/event-card";
import { EmptyState } from "@/components/shared/empty-state";
import { AnimatedTabPanel } from "@/components/shared/animated-tab-panel";
import type { EventStatus, Post } from "@/lib/types";

type EventPost = Post & { event: NonNullable<Post["event"]> };

const tabs: { value: EventStatus; label: string }[] = [
  { value: "current", label: "Berlangsung" },
  { value: "upcoming", label: "Akan Datang" },
  { value: "past", label: "Selesai" },
];

function EventGrid({
  status,
  events,
  isFiltering,
}: {
  status: EventStatus;
  events: EventPost[];
  isFiltering: boolean;
}) {
  if (events.length === 0) {
    if (isFiltering) {
      return (
        <EmptyState
          icon={SearchX}
          title="Tidak ada hasil"
          description="Tidak ada kegiatan yang cocok dengan kata kunci pencarianmu. Coba kata kunci lain."
        />
      );
    }
    return (
      <EmptyState
        title="Belum ada kegiatan"
        description={`Tidak ada kegiatan dengan status "${status}" saat ini.`}
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((post, index) => (
        <EventCard key={post.id} post={post} status={status} index={index} />
      ))}
    </div>
  );
}

/**
 * Client-side search + tab filter over the events already fetched server
 * side in app/(public)/kegiatan/page.tsx — the dataset is small so a
 * dedicated backend search endpoint isn't worth it (per the brief).
 */
export function KegiatanExplorer({
  eventsByStatus,
}: {
  eventsByStatus: Record<EventStatus, EventPost[]>;
}) {
  const [query, setQuery] = useState("");
  const trimmed = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!trimmed) return eventsByStatus;
    const result = {} as Record<EventStatus, EventPost[]>;
    (Object.keys(eventsByStatus) as EventStatus[]).forEach((status) => {
      result[status] = eventsByStatus[status].filter((post) =>
        post.title.toLowerCase().includes(trimmed)
      );
    });
    return result;
  }, [eventsByStatus, trimmed]);

  return (
    <div>
      <div className="relative mb-6 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari kegiatan berdasarkan judul..."
          className="pl-9"
          aria-label="Cari kegiatan"
        />
      </div>

      <Tabs defaultValue="upcoming">
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
              <span className="ml-1.5 text-muted-foreground">
                ({filtered[tab.value].length})
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="mt-6">
            <AnimatedTabPanel>
              <EventGrid
                status={tab.value}
                events={filtered[tab.value]}
                isFiltering={!!trimmed}
              />
            </AnimatedTabPanel>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
