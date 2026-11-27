// TODO(rafli): POST /posts + upload media POST /posts/:id/media + field event — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Rafli) → "Posts".
// Pakai standar bersama: useApiQuery/useApi/toastApiError dari lib/api.ts, skeleton & ErrorState dari components/shared/loading-states.
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { ImagePlus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";

const postSchema = z.object({
  type: z.enum(["EVENT", "ARTICLE", "IMAGE"]),
  title: z.string().min(5, "Judul minimal 5 karakter"),
  content: z.string().min(20, "Konten minimal 20 karakter"),
  location: z.string().optional(),
});

type PostValues = z.infer<typeof postSchema>;

export default function NewPostPage() {
  const form = useForm<PostValues>({
    resolver: zodResolver(postSchema),
    defaultValues: { type: "ARTICLE", title: "", content: "", location: "" },
  });

  const type = form.watch("type");

  // TODO: replace with POST {NEXT_PUBLIC_API_URL}/posts once the posts
  // module (CLAUDE.md section 8) is ready.
  function onSave(status: "DRAFT" | "PUBLISHED") {
    return form.handleSubmit((values) => {
      console.log("save post (mock)", { ...values, status });
      toast.info(
        `Backend belum terhubung — post akan disimpan sebagai ${status} setelah API tersedia.`
      );
    });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Tambah Post"
        description="Buat event, artikel, atau galeri gambar baru."
      />

      <Card>
        <CardContent className="pt-6">
          <Form {...form}>
            <form className="space-y-5">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipe Post</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih tipe post" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="EVENT">Event</SelectItem>
                        <SelectItem value="ARTICLE">Artikel</SelectItem>
                        <SelectItem value="IMAGE">Galeri Gambar</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Judul</FormLabel>
                    <FormControl>
                      <Input placeholder="Judul post" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {type === "EVENT" ? (
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lokasi</FormLabel>
                      <FormControl>
                        <Input placeholder="Lokasi kegiatan" {...field} />
                      </FormControl>
                      <FormDescription>
                        Tanggal mulai/selesai kegiatan akan ditambahkan pada
                        form lengkap setelah backend tersedia.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : null}

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Konten</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Tulis konten di sini..."
                        className="min-h-40"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div>
                <label className="text-sm font-medium">Media / Gambar</label>
                <div className="mt-2 flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-neutral-light/60 px-6 py-10 text-center">
                  <ImagePlus className="h-6 w-6 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Upload media akan aktif setelah modul media/storage
                    tersedia.
                  </p>
                  <Input type="file" disabled className="max-w-xs" />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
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
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
