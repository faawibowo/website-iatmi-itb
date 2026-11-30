// Catatan: upload foto profil menunggu endpoint POST /users/:id/avatar (Kiya Tugas 3).
// Setelah tersedia: kirim FormData field "file" (gambar, maks 2 MB) lewat api.post, lalu
// panggil refresh() dari useAuth() supaya avatar di topbar ikut berubah.
"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, FormSkeleton } from "@/components/shared/loading-states";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { toastApiError, useApi, useApiQuery } from "@/lib/api";
import type { ApiUser } from "@/lib/api-types";
import { resolveMediaUrl } from "@/lib/utils";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter"),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\+?[0-9\s-]{8,20}$/.test(v), "Format no. HP tidak valid")
    .optional(),
});

type ProfileValues = z.infer<typeof profileSchema>;

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function ProfilePage() {
  const api = useApi();
  const { user: session, refresh } = useAuth();
  // Tunggu id user dari sesi login sebelum mengambil data lengkap.
  const { data: user, error, reload } = useApiQuery<ApiUser>(
    session ? `/users/${session.id}` : null
  );
  const [saving, setSaving] = useState(false);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", phone: "" },
  });

  useEffect(() => {
    if (user) form.reset({ name: user.name, phone: user.phone ?? "" });
  }, [user, form]);

  async function onSubmit(values: ProfileValues) {
    if (!user) return;
    setSaving(true);
    try {
      await api.patch(`/users/${user.id}`, {
        name: values.name,
        // String kosong = hapus no. HP.
        phone: values.phone ?? "",
      });
      toast.success("Profil berhasil disimpan.");
      await reload();
      // Perbarui nama di topbar/sidebar.
      await refresh();
    } catch (err) {
      toastApiError(err, "Gagal menyimpan profil.");
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl">
        <ErrorState error={error} onRetry={reload} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl">
        <FormSkeleton fields={3} />
      </div>
    );
  }

  const roles = user.userRoles.map((ur) => ur.role.name);

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Profil Saya" description="Ubah nama, foto, dan no. HP kamu." />

      <Card>
        <CardContent className="space-y-6 pt-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              {user.avatarUrl ? <AvatarImage src={resolveMediaUrl(user.avatarUrl)} alt={user.name} /> : null}
              <AvatarFallback className="bg-primary text-lg text-primary-foreground">
                {initials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <Button type="button" variant="outline" size="sm" disabled>
                Ganti Foto
              </Button>
              <p className="mt-1 text-xs text-muted-foreground">Upload foto profil segera tersedia.</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {roles.map((role) => (
              <Badge key={role} variant="secondary">
                {role}
              </Badge>
            ))}
            {user.division ? <Badge variant="outline">Divisi {user.division.name}</Badge> : null}
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama</FormLabel>
                    <FormControl>
                      <Input disabled={saving} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="space-y-2">
                <Label htmlFor="profile-email">Email</Label>
                <Input id="profile-email" value={user.email} disabled readOnly />
              </div>
              {user.nim ? (
                <div className="space-y-2">
                  <Label htmlFor="profile-nim">NIM</Label>
                  <Input id="profile-nim" value={user.nim} disabled readOnly />
                </div>
              ) : null}
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>No. HP</FormLabel>
                    <FormControl>
                      <Input placeholder="08xxxxxxxxxx" disabled={saving} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={saving || !form.formState.isDirty}>
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Simpan Perubahan
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
