"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { PostCover } from "@/components/shared/post-cover";
import type { Post } from "@/lib/types";
import { CalendarDays, User } from "lucide-react";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function ArticleCard({
  post,
  index = 0,
}: {
  post: Post;
  /** Position within the grid — used to stagger the scroll-reveal animation. */
  index?: number;
}) {
  return (
    <motion.div
      className="h-full"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.35, ease: "easeOut", delay: index * 0.07 }}
      whileHover={{ y: -4, scale: 1.015 }}
    >
      <Link href={`/artikel/${post.slug}`} className="group block h-full">
        <Card className="h-full overflow-hidden py-0 shadow-sm transition-shadow duration-300 hover:shadow-lg">
          <PostCover
            media={post.media}
            type={post.type}
            alt={post.title}
            className="h-40 w-full"
            imageClassName="transition-transform duration-300 group-hover:scale-105"
          />
          <CardContent className="space-y-3 p-5">
            <h3 className="line-clamp-2 font-display text-lg italic leading-snug text-neutral-dark group-hover:text-primary">
              {post.title}
            </h3>
            {post.excerpt ? (
              <p className="line-clamp-2 text-sm text-muted-foreground">
                {post.excerpt}
              </p>
            ) : null}
            <div className="flex items-center gap-4 pt-1 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" />
                <span>{post.author.name}</span>
              </div>
              {post.publishedAt ? (
                <div className="flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>{formatDate(post.publishedAt)}</span>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
