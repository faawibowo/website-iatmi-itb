"use client";

import { useEffect, useMemo, useRef } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { resolveMediaUrl } from "@/lib/utils";

/** Batas backend: POST /posts/:id/media menerima maksimal 10 file per request. */
export const MAX_MEDIA_FILES = 10;

interface MediaPickerProps {
  files: File[];
  onChange: (files: File[]) => void;
  /** Media yang sudah tersimpan di server (halaman edit). Hanya ditampilkan. */
  existing?: { id: string; url: string }[];
  disabled?: boolean;
}

/**
 * Pilih gambar untuk diupload, dengan preview sebelum dikirim.
 * Upload-nya sendiri dilakukan halaman pemanggil setelah post tersimpan.
 */
export function MediaPicker({ files, onChange, existing = [], disabled }: MediaPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Object URL untuk preview; dibersihkan setiap daftar file berubah.
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  function handleSelect(list: FileList | null) {
    if (!list) return;
    const picked = Array.from(list);
    const images = picked.filter((f) => f.type.startsWith("image/"));
    if (images.length < picked.length) {
      toast.error("Hanya file gambar yang bisa diupload.");
    }
    const next = [...files, ...images];
    if (next.length > MAX_MEDIA_FILES) {
      toast.error(`Maksimal ${MAX_MEDIA_FILES} gambar sekali upload.`);
    }
    onChange(next.slice(0, MAX_MEDIA_FILES));
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeAt(index: number) {
    onChange(files.filter((_, i) => i !== index));
  }

  const hasAny = existing.length > 0 || files.length > 0;

  return (
    <div className="space-y-3">
      {hasAny ? (
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {existing.map((m) => (
            <li key={m.id} className="relative aspect-square overflow-hidden rounded-md border border-border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- gambar dari backend, host dinamis */}
              <img src={resolveMediaUrl(m.url)} alt="" className="h-full w-full object-cover" />
            </li>
          ))}
          {files.map((file, i) => (
            <li
              key={`${file.name}-${i}`}
              className="relative aspect-square overflow-hidden rounded-md border-2 border-dashed border-secondary bg-muted"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- preview blob: lokal */}
              <img src={previews[i]} alt={file.name} className="h-full w-full object-cover" />
              <span className="absolute left-1 top-1 rounded bg-background/90 px-1.5 py-0.5 text-[10px] font-medium">
                Baru
              </span>
              <button
                type="button"
                onClick={() => removeAt(i)}
                disabled={disabled}
                className="absolute right-1 top-1 rounded-full bg-background/90 p-1 text-neutral-dark shadow hover:bg-background"
                aria-label={`Batalkan ${file.name}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-neutral-light/60 px-6 py-8 text-center">
        <ImagePlus className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">
          Pilih gambar (maksimal {MAX_MEDIA_FILES}). Gambar diupload saat post disimpan.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleSelect(e.target.files)}
          disabled={disabled}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || files.length >= MAX_MEDIA_FILES}
        >
          Pilih Gambar
        </Button>
      </div>
    </div>
  );
}
