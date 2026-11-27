// TODO(rafli): dropdown member dari GET /users, submit POST /evaluations — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Rafli) → "Form evaluation".
// Pakai standar bersama: useApiQuery/useApi/toastApiError dari lib/api.ts, skeleton & ErrorState dari components/shared/loading-states.
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { mockUsers } from "@/lib/mock-data";

const evaluationSchema = z.object({
  memberId: z.string().min(1, "Pilih member"),
  period: z.string().min(3, "Periode wajib diisi"),
  score: z
    .string()
    .refine((v) => v === "" || (Number(v) >= 0 && Number(v) <= 100), {
      message: "Skor harus di antara 0-100",
    })
    .optional(),
  notes: z.string().optional(),
});

type EvaluationValues = z.infer<typeof evaluationSchema>;

export default function NewEvaluationPage() {
  const form = useForm<EvaluationValues>({
    resolver: zodResolver(evaluationSchema),
    defaultValues: { memberId: "", period: "", score: "", notes: "" },
  });

  // TODO: replace with POST {NEXT_PUBLIC_API_URL}/evaluations.
  function onSubmit(status: "DRAFT" | "SUBMITTED") {
    return form.handleSubmit((values) => {
      console.log("create evaluation (mock)", { ...values, status });
      toast.info(
        `Backend belum terhubung — evaluation akan disimpan sebagai ${status} setelah API tersedia.`
      );
    });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Buat Evaluation"
        description="Khusus role HR dan super_admin."
      />

      <Card>
        <CardContent className="pt-6">
          <Form {...form}>
            <form className="space-y-5">
              <FormField
                control={form.control}
                name="memberId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Member</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih member" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {mockUsers.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="period"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Periode</FormLabel>
                    <FormControl>
                      <Input placeholder="2026-Semester-1" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="score"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Skor (0-100)</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} max={100} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Catatan</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Catatan evaluasi kinerja..."
                        className="min-h-32"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onSubmit("DRAFT")}
                >
                  Simpan sebagai Draft
                </Button>
                <Button type="button" onClick={onSubmit("SUBMITTED")}>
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
