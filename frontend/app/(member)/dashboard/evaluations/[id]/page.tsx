// TODO(kiya): Sambungkan halaman ini ke backend — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Kiya) → "Tugas 6".
//
// Contoh yang bisa ditiru: app/(member)/dashboard/users/[id]/page.tsx (ambil 1 data berdasarkan id)
// Cara memanggil backend: lihat komentar di atas lib/api.ts.
//
// Langkah:
//   [ ] 1. Tambahkan "use client" di baris paling atas file
//   [ ] 2. Ambil data: useApiQuery<ApiEvaluation>(`/evaluations/${params.id}`)
//   [ ] 3. Tangani error:
//          - 404 → if (error?.isNotFound) notFound();  (sama seperti halaman detail user)
//          - 403 → sudah otomatis diarahkan ke /403 oleh useApiQuery, tidak perlu kode tambahan
//          - error lain → <ErrorState error={error} onRetry={reload} />
//   [ ] 4. Loading → <FormSkeleton fields={6} /> dari components/shared/loading-states
//   [ ] 5. Hapus import mockEvaluations
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { EvaluationStatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { mockEvaluations } from "@/lib/mock-data";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function EvaluationDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const evaluation = mockEvaluations.find((ev) => ev.id === params.id);

  if (!evaluation) notFound();

  const fields: { label: string; value: React.ReactNode }[] = [
    { label: "Member", value: evaluation.memberName },
    { label: "Evaluator", value: evaluation.evaluatorName },
    { label: "Periode", value: evaluation.period },
    { label: "Skor", value: evaluation.score ?? "Belum dinilai" },
    { label: "Status", value: <EvaluationStatusBadge status={evaluation.status} /> },
    { label: "Dibuat", value: formatDate(evaluation.createdAt) },
  ];

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Detail Evaluation" />

      <Card>
        <CardContent className="space-y-5 pt-6">
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.label}>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {f.label}
                </dt>
                <dd className="mt-1 text-sm text-neutral-dark">{f.value}</dd>
              </div>
            ))}
          </dl>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Catatan
            </p>
            <p className="mt-1 whitespace-pre-line text-sm text-neutral-dark">
              {evaluation.notes || "Tidak ada catatan."}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
