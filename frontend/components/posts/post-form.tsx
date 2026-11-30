"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2 } from "lucide-react";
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
import { MediaPicker } from "@/components/posts/media-picker";
import type { PostStatus } from "@/lib/types";

export const postFormSchema = z
  .object({
    type: z.enum(["EVENT", "ARTICLE", "IMAGE"]),
    title: z.string().trim().min(5, "Judul minimal 5 karakter"),
    content: z.string().trim().min(20, "Konten minimal 20 karakter"),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    location: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.type !== "EVENT") return;
    if (!v.startDate) {
      ctx.addIssue({ code: "custom", path: ["startDate"], message: "Tanggal mulai wajib diisi untuk event" });
    }
    if (v.startDate && v.endDate && new Date(v.endDate) < new Date(v.startDate)) {
      ctx.addIssue({ code: "custom", path: ["endDate"], message: "Tanggal selesai harus setelah tanggal mulai" });
    }
  });

export type PostFormValues = z.infer<typeof postFormSchema>;

/** ISO (UTC) → nilai untuk <input type="datetime-local"> dalam waktu lokal. */
export function isoToLocalInput(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Nilai <input type="datetime-local"> → ISO string untuk backend. */
export function localInputToIso(value?: string) {
  return value ? new Date(value).toISOString() : undefined;
}

interface PostFormProps {
  defaultValues: PostFormValues;
  /** Tipe tidak bisa diubah setelah post dibuat (backend tidak mendukung). */
  typeLocked?: boolean;
  existingMedia?: { id: string; url: string }[];
  files: File[];
  onFilesChange: (files: File[]) => void;
  onSubmit: (values: PostFormValues, status: PostStatus) => Promise<void>;
  /** Elemen tambahan di kiri tombol simpan (misal tombol hapus di halaman edit). */
  footerStart?: React.ReactNode;
}

export function PostForm({
  defaultValues,
  typeLocked,
  existingMedia,
  files,
  onFilesChange,
  onSubmit,
  footerStart,
}: PostFormProps) {
  const form = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues,
  });
  const [pendingStatus, setPendingStatus] = useState<PostStatus | null>(null);
  const type = form.watch("type");
  const busy = pendingStatus !== null;

  function submitAs(status: PostStatus) {
    return form.handleSubmit(async (values) => {
      setPendingStatus(status);
      try {
        await onSubmit(values, status);
      } finally {
        setPendingStatus(null);
      }
    });
  }

  return (
    <Form {...form}>
      <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipe Post</FormLabel>
              <Select onValueChange={field.onChange} value={field.value} disabled={typeLocked || busy}>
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
              {typeLocked ? <FormDescription>Tipe post tidak bisa diubah setelah dibuat.</FormDescription> : null}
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
                <Input placeholder="Judul post" disabled={busy} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {type === "EVENT" ? (
          <div className="space-y-5 rounded-lg border border-border bg-neutral-light/60 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mulai</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" disabled={busy} {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Selesai (opsional)</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" disabled={busy} {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lokasi (opsional)</FormLabel>
                  <FormControl>
                    <Input placeholder="misal: Aula Barat ITB" disabled={busy} {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        ) : null}

        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Konten</FormLabel>
              <FormControl>
                <Textarea placeholder="Tulis konten di sini..." className="min-h-48" disabled={busy} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-2">
          <p className="text-sm font-medium">Media / Gambar</p>
          <MediaPicker files={files} onChange={onFilesChange} existing={existingMedia} disabled={busy} />
        </div>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <div>{footerStart}</div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="button" variant="outline" onClick={submitAs("DRAFT")} disabled={busy}>
              {pendingStatus === "DRAFT" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Simpan sebagai Draft
            </Button>
            <Button type="button" onClick={submitAs("PUBLISHED")} disabled={busy}>
              {pendingStatus === "PUBLISHED" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Publish
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
