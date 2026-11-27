// TODO(kiya): Sambungkan halaman ini ke backend — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Kiya) → "Tugas 5".
//
// Sekarang data masih dari mockEvaluations (data palsu). Contoh halaman yang sudah
// tersambung ke backend dan bisa ditiru: app/(member)/dashboard/users/page.tsx
// Cara memanggil backend: lihat komentar di atas lib/api.ts.
//
// Langkah:
//   [ ] 1. Tambahkan "use client" di baris paling atas file (karena butuh hook)
//   [ ] 2. Tambahkan tipe ApiEvaluation + fungsi apiEvaluationToEvaluation() di lib/api-types.ts
//          (bentuk respons ada di docs/tasks/Pembagian-Tugas-Tim.docx (bagian Kiya))
//   [ ] 3. Ambil data: const { data, error, isLoading, reload } = useApiQuery<ApiEvaluation[]>("/evaluations");
//   [ ] 4. Loading → <TableSkeleton columns={6} />, gagal → <ErrorState error={error} onRetry={reload} />
//          (keduanya dari components/shared/loading-states)
//   [ ] 5. Tombol "Buat Evaluation" hanya tampil untuk role hr & super_admin
//          (pakai `const { user } = useAuth()` dari components/providers/auth-provider)
//   [ ] 6. Hapus import mockEvaluations
import Link from "next/link";
import { Eye } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { EvaluationStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { mockEvaluations } from "@/lib/mock-data";

export default function EvaluationsPage() {
  const evaluations = mockEvaluations;

  return (
    <div>
      <PageHeader
        title="Evaluations"
        description="Member melihat evaluation miliknya sendiri; HR/admin melihat semua evaluation."
        actionLabel="Buat Evaluation"
        actionHref="/dashboard/evaluations/new"
      />

      {evaluations.length === 0 ? (
        <EmptyState
          title="Belum ada evaluation"
          description="Laporan evaluation dari divisi HR akan muncul di sini."
        />
      ) : (
        <div className="rounded-lg border border-border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Periode</TableHead>
                <TableHead>Evaluator</TableHead>
                <TableHead>Skor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {evaluations.map((ev) => (
                <TableRow key={ev.id}>
                  <TableCell className="font-medium">
                    {ev.memberName}
                  </TableCell>
                  <TableCell>{ev.period}</TableCell>
                  <TableCell>{ev.evaluatorName}</TableCell>
                  <TableCell>{ev.score ?? "—"}</TableCell>
                  <TableCell>
                    <EvaluationStatusBadge status={ev.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/dashboard/evaluations/${ev.id}`}>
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
