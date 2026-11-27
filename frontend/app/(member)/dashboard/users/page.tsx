"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states";
import { toastApiError, useApi, useApiQuery } from "@/lib/api";
import { apiUserToUser, type ApiUser } from "@/lib/api-types";

export default function UsersPage() {
  // Contoh standar bersama (lib/api.ts): useApiQuery untuk memuat data, useApi untuk mengirim data.
  const api = useApi();
  const { data, error, isLoading, reload } = useApiQuery<ApiUser[]>("/users");
  const users = useMemo(() => (data ? data.map(apiUserToUser) : null), [data]);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", nim: "", phone: "" });

  const filtered = useMemo(() => {
    if (!users) return [];
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  async function handleCreate() {
    if (!form.name || !form.email || form.password.length < 8) {
      toast.error("Nama, email wajib diisi dan password minimal 8 karakter.");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/users", {
        name: form.name,
        email: form.email,
        password: form.password,
        nim: form.nim || undefined,
        phone: form.phone || undefined,
      });
      toast.success("User baru berhasil dibuat dengan role default \"member\".");
      setDialogOpen(false);
      setForm({ name: "", email: "", password: "", nim: "", phone: "" });
      reload();
    } catch (err) {
      toastApiError(err, "Gagal membuat user.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Kelola User"
        description="Buat akun baru dan atur role setiap anggota. Registrasi tidak self-service."
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Input
          placeholder="Cari nama atau email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>+ Tambah User</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambah User Baru</DialogTitle>
              <DialogDescription>
                Akun baru akan diberi role default &quot;member&quot;. Role
                tambahan dapat diberikan setelah akun dibuat.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="new-user-name">Nama</Label>
                <Input
                  id="new-user-name"
                  placeholder="Nama lengkap"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-user-email">Email</Label>
                <Input
                  id="new-user-email"
                  type="email"
                  placeholder="nama@email.com"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-user-password">Password</Label>
                <Input
                  id="new-user-password"
                  type="password"
                  placeholder="Minimal 8 karakter"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="new-user-nim">NIM (opsional)</Label>
                  <Input
                    id="new-user-nim"
                    value={form.nim}
                    onChange={(e) => setForm((f) => ({ ...f, nim: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-user-phone">No. HP (opsional)</Label>
                  <Input
                    id="new-user-phone"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreate} disabled={submitting}>
                {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Simpan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading && !users ? (
        <TableSkeleton columns={6} />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !users ? null : filtered.length === 0 ? (
        <EmptyState
          title={users.length === 0 ? "Belum ada user" : "Tidak ditemukan"}
          description={
            users.length === 0
              ? "Tambahkan akun anggota IATMI SM ITB pertama."
              : "Tidak ada user yang cocok dengan pencarian."
          }
        />
      ) : (
        <div className="rounded-lg border border-border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Divisi</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.division ?? "—"}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {user.roles.map((role) => (
                        <Badge key={role} variant="secondary">
                          {role}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        user.isActive
                          ? "border-success/30 bg-success/15 text-success"
                          : "border-border bg-muted text-muted-foreground"
                      }
                    >
                      {user.isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/dashboard/users/${user.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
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
