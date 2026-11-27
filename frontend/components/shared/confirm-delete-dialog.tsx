"use client";

import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ConfirmDeleteDialogProps {
  itemLabel: string;
  onConfirm?: () => void;
}

export function ConfirmDeleteDialog({
  itemLabel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Trash2 className="h-4 w-4 text-danger" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus {itemLabel}?</DialogTitle>
          <DialogDescription>
            Tindakan ini tidak dapat dibatalkan. Data akan dihapus secara
            permanen setelah backend terhubung.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogTrigger asChild>
            <Button variant="outline">Batal</Button>
          </DialogTrigger>
          <DialogTrigger asChild>
            <Button
              variant="destructive"
              onClick={() => {
                onConfirm?.();
                toast.success(`${itemLabel} dihapus (mock).`);
              }}
            >
              Hapus
            </Button>
          </DialogTrigger>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
