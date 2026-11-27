"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { PostCover } from "@/components/shared/post-cover";
import { EventStatusBadge } from "@/components/shared/status-badge";
import { getEventStatus } from "@/lib/event-status";
import type { EventStatus, Post } from "@/lib/types";
import { CalendarDays, MapPin } from "lucide-react";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function EventCard({
  post,
  status: statusProp,
  index = 0,
}: {
  post: Post & { event: NonNullable<Post["event"]> };
  status?: EventStatus;
  /** Position within the grid — used to stagger the scroll-reveal animation. */
  index?: number;
}) {
  // The /events endpoint already computes status server-side (CLAUDE.md
  // section 4/9) — prefer it when supplied instead of recomputing.
  const status = statusProp ?? getEventStatus(post.event);
  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.35, ease: "easeOut", delay: index * 0.07 }}
      whileHover={{ y: -4, scale: 1.015 }}
    >
      <Link href={`/kegiatan/${post.slug}`} className="group block h-full">
        <Card className="h-full overflow-hidden py-0 shadow-sm transition-shadow duration-300 hover:shadow-lg">
          <PostCover
            media={post.media}
            type="EVENT"
            alt={post.title}
            className="h-40 w-full"
            imageClassName="transition-transform duration-300 group-hover:scale-105"
          />
          <CardContent className="space-y-3 p-5">
            <EventStatusBadge status={status} />
            <h3 className="line-clamp-2 font-display text-lg italic leading-snug text-neutral-dark group-hover:text-primary">
              {post.title}
            </h3>
            <div className="space-y-1.5 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 shrink-0" />
                <span>{formatDate(post.event.startDate)}</span>
              </div>
              {post.event.location ? (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span className="line-clamp-1">{post.event.location}</span>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
