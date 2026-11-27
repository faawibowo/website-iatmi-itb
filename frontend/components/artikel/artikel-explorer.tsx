"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarDays, Search, SearchX, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArticleCard } from "@/components/shared/article-card";
import { EmptyState } from "@/components/shared/empty-state";
import { PostCover } from "@/components/shared/post-cover";
import type { Post } from "@/lib/types";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function FeaturedArticleCard({ post }: { post: Post }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="mb-10"
    >
      <Link href={`/artikel/${post.slug}`} className="group block">
        <div className="grid overflow-hidden rounded-2xl border border-border shadow-sm transition-shadow duration-300 hover:shadow-lg sm:grid-cols-2">
          <PostCover
            media={post.media}
            type={post.type}
            alt={post.title}
            className="h-56 w-full sm:h-full"
            imageClassName="transition-transform duration-300 group-hover:scale-105"
            priority
          />
          <div className="flex flex-col justify-center gap-3 bg-background p-6 sm:p-8">
            <Badge className="w-fit border-0 bg-gradient-to-r from-gradient-from via-gradient-via to-gradient-to text-white">
              Terbaru
            </Badge>
            <h2 className="font-display text-2xl italic leading-snug text-neutral-dark group-hover:text-primary sm:text-3xl">
              {post.title}
            </h2>
            {post.excerpt ? (
              <p className="line-clamp-3 text-sm text-muted-foreground sm:text-base">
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
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/**
 * Client-side search over the articles/galleries already fetched server
 * side in app/(public)/artikel/page.tsx, plus a featured/spotlight card for
 * the most recent item (list arrives pre-sorted newest-first). The featured
 * card is hidden while a search is active so it doesn't duplicate a result
 * already shown in the filtered grid below.
 */
export function ArtikelExplorer({ articles }: { articles: Post[] }) {
  const [query, setQuery] = useState("");
  const trimmed = query.trim().toLowerCase();

  const [featured, ...rest] = articles;
  const isFiltering = trimmed.length > 0;

  const filtered = useMemo(() => {
    const source = isFiltering ? articles : rest;
    if (!isFiltering) return source;
    return source.filter((post) => post.title.toLowerCase().includes(trimmed));
  }, [articles, rest, isFiltering, trimmed]);

  return (
    <div>
      <div className="relative mb-8 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari artikel berdasarkan judul..."
          className="pl-9"
          aria-label="Cari artikel"
        />
      </div>

      {articles.length === 0 ? (
        <EmptyState
          title="Belum ada artikel"
          description="Artikel akan tampil di sini setelah dipublikasikan."
        />
      ) : (
        <>
          {!isFiltering && featured ? <FeaturedArticleCard post={featured} /> : null}

          {filtered.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((post, index) => (
                <ArticleCard key={post.id} post={post} index={index} />
              ))}
            </div>
          ) : isFiltering ? (
            <EmptyState
              icon={SearchX}
              title="Tidak ada hasil"
              description="Tidak ada artikel yang cocok dengan kata kunci pencarianmu. Coba kata kunci lain."
            />
          ) : null}
        </>
      )}
    </div>
  );
}
