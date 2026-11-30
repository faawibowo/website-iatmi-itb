"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ConfirmDeleteDialogProps {
  itemLabel: string;
  /**
   * Dipanggil saat tombol "Hapus" diklik. Boleh async: dialog menampilkan
   * loading dan baru tertutup setelah promise selesai. Kalau promise reject,
   * dialog tetap terbuka (toast error ditangani oleh pemanggil).
   */
  onConfirm?: () => void | Promise<void>;
  /** Tombol pemicu custom. Default: ikon tempat sampah. */
  trigger?: React.ReactNode;
}

export function ConfirmDeleteDialog({
  itemLabel,
  onConfirm,
  trigger,
}: ConfirmDeleteDialogProps) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleConfirm() {
    setPending(true);
    try {
      await onConfirm?.();
      setOpen(false);
    } catch {
      // Biarkan dialog terbuka; pemanggil yang menampilkan pesan error.
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !pending && setOpen(v)}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="ghost" size="icon" aria-label={`Hapus ${itemLabel}`}>
            <Trash2 className="h-4 w-4 text-danger" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus {itemLabel}?</DialogTitle>
          <DialogDescription>
            Tindakan ini tidak dapat dibatalkan. Data akan dihapus secara
            permanen.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={pending}>
              Batal
            </Button>
          </DialogClose>
          <Button variant="destructive" onClick={handleConfirm} disabled={pending}>
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Hapus
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
