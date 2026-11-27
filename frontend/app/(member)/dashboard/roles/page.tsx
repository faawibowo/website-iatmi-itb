// TODO(rafli): GET /roles + GET /permissions, POST/PATCH /roles — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Rafli) → "Roles".
// Pakai standar bersama: useApiQuery/useApi/toastApiError dari lib/api.ts, skeleton & ErrorState dari components/shared/loading-states.
"use client";

import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { mockRoles } from "@/lib/mock-data";

export default function RolesPage() {
  const roles = mockRoles;

  return (
    <div>
      <PageHeader
        title="Roles &amp; Permissions"
        description="Khusus super_admin — atur role dan permission granular."
      />

      <div className="mb-4 flex justify-end">
        <Dialog>
          <DialogTrigger asChild>
            <Button>+ Buat Role</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Buat Role Baru</DialogTitle>
              <DialogDescription>
                Permission dapat ditambahkan setelah role dibuat.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="role-name">Nama Role</Label>
                <Input id="role-name" placeholder="misal: divisi_acara" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="role-desc">Deskripsi</Label>
                <Input id="role-desc" placeholder="Deskripsi singkat role" />
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={() =>
                  toast.info(
                    "Backend belum terhubung — role akan dibuat setelah API /roles tersedia."
                  )
                }
              >
                Simpan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {roles.length === 0 ? (
        <EmptyState
          title="Belum ada role"
          description="Buat role pertama untuk mengatur akses granular."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {roles.map((role) => (
            <Card key={role.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="font-mono text-base">
                    {role.name}
                  </CardTitle>
                  <Badge variant="secondary">{role.memberCount} anggota</Badge>
                </div>
                <CardDescription>{role.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {role.permissions.map((perm) => (
                    <Badge key={perm} variant="outline" className="font-mono text-xs">
                      {perm}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
