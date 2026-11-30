"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Lock, RotateCcw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState, TableSkeleton } from "@/components/shared/loading-states";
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
import { toastApiError, useApi, useApiQuery } from "@/lib/api";
import { apiRoleToRole, type ApiPermission, type ApiRole } from "@/lib/api-types";
import { cn } from "@/lib/utils";

// Role ini read-only di UI supaya super_admin tidak sengaja mengunci dirinya sendiri.
const LOCKED_ROLES = new Set(["super_admin"]);
const ROLE_NAME_PATTERN = /^[a-z][a-z0-9_]*$/;

type Matrix = Record<string, Set<string>>; // roleId → set nama permission

function toMatrix(roles: ApiRole[]): Matrix {
  return Object.fromEntries(
    roles.map((r) => [r.id, new Set(r.rolePermissions.map((rp) => rp.permission.name))])
  );
}

function sameSet(a: Set<string>, b: Set<string>) {
  return a.size === b.size && Array.from(a).every((x) => b.has(x));
}

export default function RolesPage() {
  const api = useApi();
  const rolesQuery = useApiQuery<ApiRole[]>("/roles");
  const permsQuery = useApiQuery<ApiPermission[]>("/permissions");

  const roles = useMemo(() => (rolesQuery.data ? rolesQuery.data.map((r) => apiRoleToRole(r)) : null), [rolesQuery.data]);
  const permissions = permsQuery.data;
  const original = useMemo(() => (rolesQuery.data ? toMatrix(rolesQuery.data) : {}), [rolesQuery.data]);

  // Salinan matriks yang sedang diedit. Di-reset setiap data dari server berubah.
  const [draft, setDraft] = useState<Matrix>({});
  useEffect(() => setDraft(toMatrix(rolesQuery.data ?? [])), [rolesQuery.data]);

  const [savingRoleId, setSavingRoleId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [newPerms, setNewPerms] = useState<Set<string>>(new Set());

  const dirtyRoleIds = useMemo(
    () => Object.keys(draft).filter((id) => original[id] && !sameSet(draft[id], original[id])),
    [draft, original]
  );

  function toggle(roleId: string, perm: string) {
    setDraft((d) => {
      const next = new Set(d[roleId]);
      if (next.has(perm)) next.delete(perm);
      else next.add(perm);
      return { ...d, [roleId]: next };
    });
  }

  function resetRole(roleId: string) {
    setDraft((d) => ({ ...d, [roleId]: new Set(original[roleId]) }));
  }

  async function saveRole(roleId: string, roleName: string) {
    setSavingRoleId(roleId);
    try {
      await api.patch(`/roles/${roleId}`, { permissionNames: Array.from(draft[roleId]) });
      toast.success(`Permission role "${roleName}" disimpan.`);
      await rolesQuery.reload();
    } catch (err) {
      toastApiError(err, `Gagal menyimpan role "${roleName}".`);
    } finally {
      setSavingRoleId(null);
    }
  }

  async function handleCreate() {
    const name = form.name.trim();
    if (!ROLE_NAME_PATTERN.test(name)) {
      toast.error("Nama role pakai huruf kecil, angka, dan underscore (misal: divisi_acara).");
      return;
    }
    setCreating(true);
    try {
      await api.post("/roles", {
        name,
        description: form.description.trim() || undefined,
        permissionNames: Array.from(newPerms),
      });
      toast.success(`Role "${name}" berhasil dibuat.`);
      setDialogOpen(false);
      setForm({ name: "", description: "" });
      setNewPerms(new Set());
      await rolesQuery.reload();
    } catch (err) {
      toastApiError(err, "Gagal membuat role.");
    } finally {
      setCreating(false);
    }
  }

  const error = rolesQuery.error ?? permsQuery.error;
  const loading = (rolesQuery.isLoading && !rolesQuery.data) || (permsQuery.isLoading && !permsQuery.data);

  return (
    <div>
      <PageHeader
        title="Roles & Permissions"
        description="Khusus super_admin. Centang permission untuk setiap role, lalu simpan per role."
      />

      <div className="mb-4 flex justify-end">
        <Dialog open={dialogOpen} onOpenChange={(v) => !creating && setDialogOpen(v)}>
          <DialogTrigger asChild>
            <Button disabled={!permissions}>+ Buat Role</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Buat Role Baru</DialogTitle>
              <DialogDescription>Nama role tidak bisa diubah setelah dibuat.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="role-name">Nama Role</Label>
                <Input
                  id="role-name"
                  placeholder="misal: divisi_acara"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="role-desc">Deskripsi (opsional)</Label>
                <Input
                  id="role-desc"
                  placeholder="Deskripsi singkat role"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                />
              </div>
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Permission</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {permissions?.map((p) => (
                    <label key={p.id} className="flex items-start gap-2 text-sm">
                      <input
                        type="checkbox"
                        className="mt-0.5 h-4 w-4 accent-primary"
                        checked={newPerms.has(p.name)}
                        onChange={() =>
                          setNewPerms((s) => {
                            const next = new Set(s);
                            if (next.has(p.name)) next.delete(p.name);
                            else next.add(p.name);
                            return next;
                          })
                        }
                      />
                      <span className="font-mono text-xs leading-5">{p.name}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
            <DialogFooter>
              <Button onClick={handleCreate} disabled={creating}>
                {creating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Simpan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <TableSkeleton columns={5} rows={8} />
      ) : error ? (
        <ErrorState
          error={error}
          onRetry={() => {
            void rolesQuery.reload();
            void permsQuery.reload();
          }}
        />
      ) : !roles || !permissions ? null : roles.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="Belum ada role"
          description="Buat role pertama untuk mengatur akses granular."
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-border bg-background">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="sticky left-0 z-10 min-w-48 bg-background">Permission</TableHead>
                  {roles.map((role) => (
                    <TableHead key={role.id} className="min-w-32 text-center">
                      <span className="inline-flex items-center gap-1 font-mono text-xs">
                        {LOCKED_ROLES.has(role.name) ? <Lock className="h-3 w-3" aria-label="read-only" /> : null}
                        {role.name}
                      </span>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {permissions.map((perm) => (
                  <TableRow key={perm.id}>
                    <TableCell className="sticky left-0 z-10 bg-background">
                      <p className="font-mono text-xs">{perm.name}</p>
                      {perm.description ? (
                        <p className="text-xs text-muted-foreground">{perm.description}</p>
                      ) : null}
                    </TableCell>
                    {roles.map((role) => {
                      const locked = LOCKED_ROLES.has(role.name);
                      const checked = draft[role.id]?.has(perm.name) ?? false;
                      const changed = checked !== (original[role.id]?.has(perm.name) ?? false);
                      return (
                        <TableCell key={role.id} className={cn("text-center", changed && "bg-secondary/15")}>
                          <input
                            type="checkbox"
                            className="h-4 w-4 accent-primary disabled:opacity-60"
                            checked={checked}
                            disabled={locked || savingRoleId === role.id}
                            onChange={() => toggle(role.id, perm.name)}
                            aria-label={`${perm.name} untuk ${role.name}`}
                          />
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
                <TableRow className="hover:bg-transparent">
                  <TableCell className="sticky left-0 z-10 bg-background text-xs text-muted-foreground">
                    Simpan perubahan
                  </TableCell>
                  {roles.map((role) => {
                    const dirty = dirtyRoleIds.includes(role.id);
                    if (LOCKED_ROLES.has(role.name)) {
                      return (
                        <TableCell key={role.id} className="text-center text-xs text-muted-foreground">
                          Read-only
                        </TableCell>
                      );
                    }
                    return (
                      <TableCell key={role.id} className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            size="sm"
                            disabled={!dirty || savingRoleId !== null}
                            onClick={() => saveRole(role.id, role.name)}
                          >
                            {savingRoleId === role.id ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : null}
                            Simpan
                          </Button>
                          {dirty ? (
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8"
                              onClick={() => resetRole(role.id)}
                              aria-label={`Batalkan perubahan ${role.name}`}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    );
                  })}
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Sel yang berwarna menandakan perubahan yang belum disimpan. Role{" "}
            <span className="font-mono">super_admin</span> tidak bisa diubah dari sini.
          </p>
        </>
      )}
    </div>
  );
}
