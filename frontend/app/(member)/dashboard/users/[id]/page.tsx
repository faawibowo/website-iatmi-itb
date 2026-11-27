"use client";

import { useEffect, useMemo, useState } from "react";
import { notFound } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/components/providers/auth-provider";
import { FormSkeleton, ErrorState } from "@/components/shared/loading-states";
import { toastApiError, useApi, useApiQuery } from "@/lib/api";
import { apiUserToUser, type ApiUser } from "@/lib/api-types";
import type { Division } from "@/lib/types";

interface ApiRoleSummary {
  id: string;
  name: string;
}

export default function UserDetailPage({ params }: { params: { id: string } }) {
  const api = useApi();
  const { user: currentUser } = useAuth();
  const isSuperAdmin = currentUser?.roles.includes("super_admin") ?? false;

  // Contoh standar bersama: tiga useApiQuery terpisah. `null` = jangan ambil (roles khusus super_admin).
  const userQuery = useApiQuery<ApiUser>(`/users/${params.id}`);
  const { data: divisions = [] } = useApiQuery<Division[]>("/divisions");
  const { data: roleData = [] } = useApiQuery<ApiRoleSummary[]>(isSuperAdmin ? "/roles" : null);
  const roles = roleData.map((r) => ({ id: r.id, name: r.name }));

  const rawUser = userQuery.data;
  const user = useMemo(() => (rawUser ? apiUserToUser(rawUser) : null), [rawUser]);
  const [form, setForm] = useState({ name: "", phone: "", divisionId: "" });
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [pendingRoleId, setPendingRoleId] = useState<string | null>(null);

  // Isi form setiap kali data user dari server berubah (pertama kali dimuat / setelah reload).
  useEffect(() => {
    if (!rawUser) return;
    setForm({
      name: rawUser.name,
      phone: rawUser.phone ?? "",
      divisionId: rawUser.divisionId ?? "",
    });
  }, [rawUser]);

  if (userQuery.error?.isNotFound) notFound();

  async function handleSave() {
    setSaving(true);
    try {
      await api.patch(`/users/${params.id}`, {
        name: form.name,
        phone: form.phone || undefined,
        ...(isSuperAdmin ? { divisionId: form.divisionId || undefined } : {}),
      });
      toast.success("Perubahan berhasil disimpan.");
      userQuery.reload();
    } catch (err) {
      toastApiError(err, "Gagal menyimpan perubahan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive() {
    if (!user) return;
    setToggling(true);
    try {
      await api.patch(`/users/${params.id}`, { isActive: !user.isActive });
      toast.success(user.isActive ? "Akun dinonaktifkan." : "Akun diaktifkan kembali.");
      userQuery.reload();
    } catch (err) {
      toastApiError(err, "Gagal mengubah status akun.");
    } finally {
      setToggling(false);
    }
  }

  async function handleToggleRole(role: ApiRoleSummary, assigned: boolean) {
    if (!isSuperAdmin) {
      toast.info("Hanya super_admin yang dapat mengubah role assignment.");
      return;
    }
    setPendingRoleId(role.id);
    try {
      if (assigned) {
        await api.del(`/users/${params.id}/roles/${role.id}`);
      } else {
        await api.post(`/users/${params.id}/roles`, { roleId: role.id });
      }
      toast.success(`Role "${role.name}" ${assigned ? "dicabut" : "ditambahkan"}.`);
      userQuery.reload();
    } catch (err) {
      toastApiError(err, `Gagal ${assigned ? "mencabut" : "menambahkan"} role "${role.name}".`);
    } finally {
      setPendingRoleId(null);
    }
  }

  if (userQuery.error) {
    return (
      <div className="mx-auto max-w-2xl">
        <ErrorState error={userQuery.error} onRetry={userQuery.reload} />
      </div>
    );
  }

  if (!user || !rawUser) {
    return (
      <div className="mx-auto max-w-2xl">
        <FormSkeleton fields={4} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title={user.name}
        description={`${user.email} · dibuat ${new Date(user.createdAt).toLocaleDateString("id-ID")}`}
      />

      <Card>
        <CardHeader>
          <CardTitle>Detail Akun</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="user-name">Nama</Label>
              <Input
                id="user-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="user-email">Email</Label>
              <Input id="user-email" defaultValue={user.email} disabled />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="user-phone">No. HP</Label>
              <Input
                id="user-phone"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="user-division">Divisi</Label>
              <Select
                value={form.divisionId || "none"}
                onValueChange={(v) => setForm((f) => ({ ...f, divisionId: v === "none" ? "" : v }))}
                disabled={!isSuperAdmin}
              >
                <SelectTrigger id="user-division">
                  <SelectValue placeholder="Pilih divisi" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tanpa divisi</SelectItem>
                  {divisions.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant={user.isActive ? "outline" : "default"} onClick={handleToggleActive} disabled={toggling}>
              {toggling ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {user.isActive ? "Nonaktifkan Akun" : "Aktifkan Akun"}
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Simpan Perubahan
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Role Assignment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(isSuperAdmin ? roles : rawUser.userRoles.map((ur) => ur.role)).map((role) => {
              const assigned = user.roles.includes(role.name);
              return (
                <button
                  key={role.id}
                  type="button"
                  disabled={!isSuperAdmin || pendingRoleId === role.id}
                  onClick={() => handleToggleRole(role, assigned)}
                >
                  <Badge
                    variant={assigned ? "default" : "outline"}
                    className={isSuperAdmin ? "cursor-pointer" : ""}
                  >
                    {pendingRoleId === role.id ? (
                      <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                    ) : null}
                    {role.name}
                  </Badge>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            {isSuperAdmin
              ? "Klik role untuk assign/cabut."
              : "Hanya super_admin yang dapat mengubah role assignment."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
