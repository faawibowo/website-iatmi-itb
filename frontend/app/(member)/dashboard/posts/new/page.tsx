"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { PostForm, localInputToIso, type PostFormValues } from "@/components/posts/post-form";
import { toastApiError, useApi } from "@/lib/api";
import type { ApiPost } from "@/lib/api-types";
import type { PostStatus } from "@/lib/types";

export default function NewPostPage() {
  const api = useApi();
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);

  async function handleSubmit(values: PostFormValues, status: PostStatus) {
    const isEvent = values.type === "EVENT";

    // 1. Buat post dulu untuk mendapatkan id-nya.
    let post: ApiPost;
    try {
      post = await api.post<ApiPost>("/posts", {
        type: values.type,
        title: values.title,
        content: values.content,
        status,
        ...(isEvent
          ? {
              startDate: localInputToIso(values.startDate),
              endDate: localInputToIso(values.endDate),
              location: values.location || undefined,
            }
          : {}),
      });
    } catch (err) {
      toastApiError(err, "Gagal menyimpan post.");
      return;
    }

    // 2. Upload media ke id hasil create.
    if (files.length > 0) {
      const body = new FormData();
      files.forEach((f) => body.append("files", f));
      try {
        await api.post(`/posts/${post.id}/media`, body);
      } catch (err) {
        // Post sudah tersimpan; arahkan ke halaman edit supaya upload bisa dicoba lagi.
        toastApiError(err, "Post tersimpan, tapi upload gambar gagal. Coba upload ulang dari halaman edit.");
        router.push(`/dashboard/posts/${post.id}/edit`);
        return;
      }
    }

    toast.success(status === "PUBLISHED" ? "Post berhasil dipublish." : "Post disimpan sebagai draft.");
    router.push("/dashboard/posts");
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Tambah Post" description="Buat event, artikel, atau galeri gambar baru." />
      <Card>
        <CardContent className="pt-6">
          <PostForm
            defaultValues={{ type: "ARTICLE", title: "", content: "", startDate: "", endDate: "", location: "" }}
            files={files}
            onFilesChange={setFiles}
            onSubmit={handleSubmit}
          />
        </CardContent>
      </Card>
    </div>
  );
}
