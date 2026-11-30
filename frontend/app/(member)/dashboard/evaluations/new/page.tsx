// Catatan (menunggu Lead): GET /users saat ini hanya untuk admin/super_admin, padahal role hr juga
// perlu memilih member. Sampai backend membuka akses untuk hr (atau membuat endpoint daftar member),
// dropdown hanya dimuat untuk admin/super_admin; untuk hr ditampilkan pesan. Setelah endpoint siap,
// ganti `canListUsers` / path query di bawah.
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, FormSkeleton } from "@/components/shared/loading-states";
import { useAuth } from "@/components/providers/auth-provider";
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
import { Card, CardContent } from "@/components/ui/card";
import { toastApiError, useApi, useApiQuery } from "@/lib/api";
import type { ApiUser } from "@/lib/api-types";
import type { EvaluationStatus } from "@/lib/types";

const evaluationSchema = z.object({
  memberId: z.string().min(1, "Pilih member"),
  period: z
    .string()
    .trim()
    .min(3, "Periode wajib diisi")
    .max(50, "Periode terlalu panjang"),
  score: z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) >= 0 && Number(v) <= 100), {
      message: "Skor harus bilangan bulat 0–100",
    }),
  notes: z.string().optional(),
});

type EvaluationValues = z.infer<typeof evaluationSchema>;

function defaultPeriod() {
  const now = new Date();
  // Semester 1: Agustus–Januari, Semester 2: Februari–Juli (kalender akademik ITB).
  const month = now.getMonth() + 1;
  const semester = month >= 8 || month === 1 ? 1 : 2;
  const year = month === 1 ? now.getFullYear() - 1 : now.getFullYear();
  return `${year}-Semester-${semester}`;
}

export default function NewEvaluationPage() {
  const api = useApi();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const roles = user?.roles ?? [];
  const canCreate = roles.some((r) => ["hr", "super_admin"].includes(r));
  const canListUsers = roles.some((r) => ["admin", "super_admin"].includes(r));

  // Halaman ini khusus hr & super_admin (sama dengan aturan POST /evaluations di backend).
  useEffect(() => {
    if (!authLoading && user && !canCreate) router.replace("/403");
  }, [authLoading, user, canCreate, router]);

  const usersQuery = useApiQuery<ApiUser[]>(canCreate && canListUsers ? "/users" : null);
  const members = useMemo(
    () =>
      (usersQuery.data ?? [])
        .filter((u) => u.isActive)
        .sort((a, b) => a.name.localeCompare(b.name, "id")),
    [usersQuery.data]
  );

  const [pendingStatus, setPendingStatus] = useState<EvaluationStatus | null>(null);
  const form = useForm<EvaluationValues>({
    resolver: zodResolver(evaluationSchema),
    defaultValues: { memberId: "", period: defaultPeriod(), score: "", notes: "" },
  });

  function submitAs(status: EvaluationStatus) {
    return form.handleSubmit(async (values) => {
      setPendingStatus(status);
      try {
        await api.post("/evaluations", {
          memberId: values.memberId,
          period: values.period,
          score: values.score === "" ? undefined : Number(values.score),
          notes: values.notes?.trim() || undefined,
          status,
        });
        toast.success(status === "SUBMITTED" ? "Evaluation berhasil disubmit." : "Evaluation disimpan sebagai draft.");
        router.push("/dashboard/evaluations");
      } catch (err) {
        toastApiError(err, "Gagal menyimpan evaluation.");
      } finally {
        setPendingStatus(null);
      }
    });
  }

  if (authLoading || !user || !canCreate) {
    return (
      <div className="mx-auto max-w-2xl">
        <FormSkeleton fields={4} />
      </div>
    );
  }

  const busy = pendingStatus !== null;

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Buat Evaluation" description="Khusus role HR dan super_admin." />

      <Card>
        <CardContent className="pt-6">
          <Form {...form}>
            <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
              <FormField
                control={form.control}
                name="memberId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Member</FormLabel>
                    {!canListUsers ? (
                      <div className="flex gap-2 rounded-md border border-warning/30 bg-warning/10 p-3 text-sm text-neutral-dark">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                        <p>
                          Daftar member belum bisa diakses oleh role HR. Fitur ini menunggu pembaruan backend;
                          sementara minta super_admin untuk membuat evaluation.
                        </p>
                      </div>
                    ) : usersQuery.error ? (
                      <ErrorState error={usersQuery.error} onRetry={usersQuery.reload} title="Gagal memuat daftar member" />
                    ) : (
                      <Select onValueChange={field.onChange} value={field.value} disabled={busy || usersQuery.isLoading}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={usersQuery.isLoading ? "Memuat member..." : "Pilih member"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {members.map((m) => (
                            <SelectItem key={m.id} value={m.id}>
                              {m.name}
                              {m.division ? ` · ${m.division.name}` : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="period"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Periode</FormLabel>
                      <FormControl>
                        <Input placeholder="2026-Semester-1" disabled={busy} {...field} />
                      </FormControl>
                      <FormDescription>Format: TAHUN-Semester-N</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="score"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Skor (0–100, opsional)</FormLabel>
                      <FormControl>
                        <Input type="number" inputMode="numeric" min={0} max={100} step={1} disabled={busy} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Catatan</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Catatan evaluasi kinerja: pencapaian, hal yang perlu ditingkatkan, dsb."
                        className="min-h-48"
                        disabled={busy}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={submitAs("DRAFT")} disabled={busy || !canListUsers}>
                  {pendingStatus === "DRAFT" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Simpan sebagai Draft
                </Button>
                <Button type="button" onClick={submitAs("SUBMITTED")} disabled={busy || !canListUsers}>
                  {pendingStatus === "SUBMITTED" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Submit
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
