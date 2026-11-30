// Catatan (menunggu Lead):
//   - Belum ada endpoint ambil 1 post milik sendiri berdasarkan id (GET /posts/:slug hanya untuk
//     PUBLISHED). Sementara post dicari dari GET /posts/mine. Ganti ke GET /posts/:id/edit kalau sudah ada.
//   - Belum ada endpoint hapus/urutkan media post, jadi media lama hanya ditampilkan.
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { ErrorState, FormSkeleton } from "@/components/shared/loading-states";
import { PostStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  PostForm,
  isoToLocalInput,
  localInputToIso,
  type PostFormValues,
} from "@/components/posts/post-form";
import { toastApiError, useApi, useApiQuery } from "@/lib/api";
import type { ApiPost } from "@/lib/api-types";
import type { PostStatus } from "@/lib/types";

export default function EditPostPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const api = useApi();
  const router = useRouter();
  const { data, error, isLoading, reload } = useApiQuery<ApiPost[]>("/posts/mine");
  const post = useMemo(() => data?.find((p) => p.id === id), [data, id]);
  const [files, setFiles] = useState<File[]>([]);

  async function handleSubmit(values: PostFormValues, status: PostStatus) {
    if (!post) return;
    const isEvent = post.type === "EVENT";
    try {
      await api.patch(`/posts/${id}`, {
        title: values.title,
        content: values.content,
        status,
        ...(isEvent
          ? {
              startDate: localInputToIso(values.startDate),
              // null = hapus tanggal selesai.
              endDate: localInputToIso(values.endDate) ?? null,
              location: values.location ?? "",
            }
          : {}),
      });
    } catch (err) {
      toastApiError(err, "Gagal menyimpan perubahan.");
      return;
    }

    if (files.length > 0) {
      const body = new FormData();
      files.forEach((f) => body.append("files", f));
      try {
        await api.post(`/posts/${id}/media`, body);
        setFiles([]);
      } catch (err) {
        toastApiError(err, "Perubahan tersimpan, tapi upload gambar gagal.");
        await reload();
        return;
      }
    }

    toast.success(status === "PUBLISHED" ? "Post berhasil dipublish." : "Post disimpan sebagai draft.");
    router.push("/dashboard/posts");
  }

  async function handleDelete() {
    try {
      await api.del(`/posts/${id}`);
      toast.success("Post dihapus.");
      router.push("/dashboard/posts");
    } catch (err) {
      toastApiError(err, "Gagal menghapus post.");
      throw err;
    }
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl">
        <ErrorState error={error} onRetry={reload} />
      </div>
    );
  }

  if (isLoading && !data) {
    return (
      <div className="mx-auto max-w-2xl">
        <FormSkeleton fields={4} />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyState
          title="Post tidak ditemukan"
          description="Post ini tidak ada atau bukan milikmu."
          actionLabel="Kembali ke daftar post"
          actionHref="/dashboard/posts"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Edit Post" description={`Mengubah "${post.title}".`} />
      <Card>
        <CardContent className="space-y-5 pt-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            Status saat ini: <PostStatusBadge status={post.status} />
          </div>
          <PostForm
            // key: isi ulang form kalau data post dari server berubah.
            key={post.updatedAt}
            typeLocked
            defaultValues={{
              type: post.type,
              title: post.title,
              content: post.content,
              startDate: isoToLocalInput(post.event?.startDate),
              endDate: isoToLocalInput(post.event?.endDate),
              location: post.event?.location ?? "",
            }}
            existingMedia={post.media}
            files={files}
            onFilesChange={setFiles}
            onSubmit={handleSubmit}
            footerStart={
              <ConfirmDeleteDialog
                itemLabel={`post "${post.title}"`}
                onConfirm={handleDelete}
                trigger={
                  <Button type="button" variant="ghost" className="text-danger hover:text-danger">
                    <Trash2 className="mr-2 h-4 w-4" /> Hapus Post
                  </Button>
                }
              />
            }
          />
          <p className="text-xs text-muted-foreground">
            Menghapus atau mengurutkan gambar yang sudah terupload belum tersedia.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
