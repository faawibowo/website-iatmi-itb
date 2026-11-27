// TODO(rafli): load post, PATCH/DELETE /posts/:id, kelola media — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Rafli) → "Posts".
// Pakai standar bersama: useApiQuery/useApi/toastApiError dari lib/api.ts, skeleton & ErrorState dari components/shared/loading-states.
"use client";

import { notFound } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { mockPosts } from "@/lib/mock-data";

const postSchema = z.object({
  title: z.string().min(5, "Judul minimal 5 karakter"),
  content: z.string().min(20, "Konten minimal 20 karakter"),
});

type PostValues = z.infer<typeof postSchema>;

export default function EditPostPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const post = mockPosts.find((p) => p.id === id);

  if (!post) notFound();

  const form = useForm<PostValues>({
    resolver: zodResolver(postSchema),
    defaultValues: { title: post.title, content: post.content },
  });

  // TODO: replace with PATCH {NEXT_PUBLIC_API_URL}/posts/:id.
  function onSave(status: "DRAFT" | "PUBLISHED") {
    return form.handleSubmit((values) => {
      console.log("update post (mock)", { id, ...values, status });
      toast.info(
        `Backend belum terhubung — perubahan akan disimpan sebagai ${status} setelah API tersedia.`
      );
    });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Edit Post"
        description={`Mengubah post "${post.title}" (${post.type}).`}
      />

      <Card>
        <CardContent className="space-y-5 pt-6">
          <Form {...form}>
            <form className="space-y-5">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Judul</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Konten</FormLabel>
                    <FormControl>
                      <Textarea className="min-h-40" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex items-center justify-between gap-3 pt-2">
                <ConfirmDeleteDialog itemLabel={`post "${post.title}"`} />
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onSave("DRAFT")}
                  >
                    Simpan sebagai Draft
                  </Button>
                  <Button type="button" onClick={onSave("PUBLISHED")}>
                    Publish
                  </Button>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
