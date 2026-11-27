// TODO(rafli): load dari /auth/me, PATCH /users/:id, upload POST /users/:id/avatar — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Rafli) → "Profile".
// Pakai standar bersama: useApiQuery/useApi/toastApiError dari lib/api.ts, skeleton & ErrorState dari components/shared/loading-states.
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { currentMockUser } from "@/lib/mock-data";

const profileSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  phone: z.string().optional(),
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
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: currentMockUser.name,
      phone: currentMockUser.phone ?? "",
    },
  });

  // TODO: replace with PATCH {NEXT_PUBLIC_API_URL}/users/:id (self, limited
  // fields) per CLAUDE.md section 8.
  function onSubmit(values: ProfileValues) {
    console.log("update profile (mock)", values);
    toast.info(
      "Backend belum terhubung — profil akan disimpan setelah API tersedia."
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title="Profil Saya"
        description="Ubah nama, foto, dan no. HP kamu."
      />

      <Card>
        <CardContent className="space-y-6 pt-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-primary text-lg text-primary-foreground">
                {initials(currentMockUser.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <Button type="button" variant="outline" size="sm" disabled>
                Ganti Foto
              </Button>
              <p className="mt-1 text-xs text-muted-foreground">
                Upload foto profil aktif setelah modul media tersedia.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {currentMockUser.roles.map((role) => (
              <Badge key={role} variant="secondary">
                {role}
              </Badge>
            ))}
          </div>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="space-y-2">
                <Label htmlFor="profile-email">Email</Label>
                <Input
                  id="profile-email"
                  defaultValue={currentMockUser.email}
                  disabled
                />
              </div>
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>No. HP</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end pt-2">
                <Button type="submit">Simpan Perubahan</Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
