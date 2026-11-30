"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FileText, Pencil } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { PostStatusBadge } from "@/components/shared/status-badge";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/components/providers/auth-provider";
import { toastApiError, useApi, useApiQuery } from "@/lib/api";
import { apiPostToPost, type ApiPost } from "@/lib/api-types";
import type { PostStatus, PostType } from "@/lib/types";

const TYPE_LABEL: Record<PostType, string> = {
  EVENT: "Event",
  ARTICLE: "Artikel",
  IMAGE: "Galeri",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function PostsPage() {
  const api = useApi();
  const { user } = useAuth();
  const isAdmin = user?.roles.some((r) => ["admin", "super_admin"].includes(r)) ?? false;

  const { data, error, isLoading, reload } = useApiQuery<ApiPost[]>("/posts/mine");
  const posts = useMemo(() => (data ? data.map(apiPostToPost) : null), [data]);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<PostType | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<PostStatus | "ALL">("ALL");

  const filtered = useMemo(() => {
    if (!posts) return [];
    const q = search.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (typeFilter === "ALL" || p.type === typeFilter) &&
        (statusFilter === "ALL" || p.status === statusFilter) &&
        (!q || p.title.toLowerCase().includes(q))
    );
  }, [posts, search, typeFilter, statusFilter]);

  async function handleDelete(id: string, title: string) {
    try {
      await api.del(`/posts/${id}`);
      toast.success(`Post "${title}" dihapus.`);
      await reload();
    } catch (err) {
      toastApiError(err, "Gagal menghapus post.");
      throw err;
    }
  }

  return (
    <div>
      <PageHeader
        title="Kelola Post"
        description={
          isAdmin
            ? "Semua event, artikel, dan galeri gambar dari seluruh anggota."
            : "Event, artikel, dan galeri gambar yang kamu buat."
        }
        actionLabel="Tambah Post"
        actionHref="/dashboard/posts/new"
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Cari judul post..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as PostType | "ALL")}>
          <SelectTrigger className="w-40" aria-label="Filter tipe">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua tipe</SelectItem>
            <SelectItem value="EVENT">Event</SelectItem>
            <SelectItem value="ARTICLE">Artikel</SelectItem>
            <SelectItem value="IMAGE">Galeri</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as PostStatus | "ALL")}>
          <SelectTrigger className="w-40" aria-label="Filter status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua status</SelectItem>
            <SelectItem value="PUBLISHED">Published</SelectItem>
            <SelectItem value="DRAFT">Draft</SelectItem>
            <SelectItem value="ARCHIVED">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading && !posts ? (
        <TableSkeleton columns={5} />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !posts ? null : filtered.length === 0 ? (
        posts.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Belum ada post"
            description="Mulai buat event, artikel, atau galeri gambar pertamamu."
            actionLabel="Tambah Post"
            actionHref="/dashboard/posts/new"
          />
        ) : (
          <EmptyState
            title="Tidak ditemukan"
            description="Tidak ada post yang cocok dengan pencarian atau filter."
          />
        )
      ) : (
        <div className="rounded-lg border border-border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead>Tipe</TableHead>
                {isAdmin ? <TableHead>Penulis</TableHead> : null}
                <TableHead>Status</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((post) => (
                <TableRow key={post.id}>
                  <TableCell className="max-w-xs truncate font-medium">{post.title}</TableCell>
                  <TableCell>{TYPE_LABEL[post.type]}</TableCell>
                  {isAdmin ? <TableCell>{post.author.name}</TableCell> : null}
                  <TableCell>
                    <PostStatusBadge status={post.status} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {formatDate(post.publishedAt ?? post.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/dashboard/posts/${post.id}/edit`} aria-label={`Edit ${post.title}`}>
                          <Pencil className="h-4 w-4" />
                        </Link>
                      </Button>
                      <ConfirmDeleteDialog
                        itemLabel={`post "${post.title}"`}
                        onConfirm={() => handleDelete(post.id, post.title)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
