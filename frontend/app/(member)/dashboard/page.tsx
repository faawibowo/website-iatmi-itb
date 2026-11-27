// TODO(lead): ganti mock data dengan GET /events?status=upcoming, GET /posts/mine, GET /evaluations — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Lead) → "Dashboard overview".
import Link from "next/link";
import { CalendarDays, FileText, ShieldCheck } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PostStatusBadge } from "@/components/shared/status-badge";
import {
  currentMockUser,
  getEventPosts,
  mockEvaluations,
  mockPosts,
} from "@/lib/mock-data";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function DashboardPage() {
  const upcoming = getEventPosts("upcoming")[0];
  const recentPosts = mockPosts.slice(0, 4);
  const myEvaluations = mockEvaluations.filter(
    (ev) => ev.memberId === currentMockUser.id
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl italic text-neutral-dark">
          Halo, {currentMockUser.name.split(" ")[0]}
        </h1>
        <p className="text-sm text-muted-foreground">
          Ringkasan aktivitas dan status keanggotaan kamu di IATMI SM ITB.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Kegiatan Terdekat
            </CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {upcoming ? (
              <>
                <p className="line-clamp-1 font-semibold text-neutral-dark">
                  {upcoming.title}
                </p>
                <p className="text-xs text-muted-foreground">
                  {upcoming.event ? formatDate(upcoming.event.startDate) : ""}
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Tidak ada kegiatan mendatang.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Post
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-neutral-dark">
              {mockPosts.length}
            </p>
            <p className="text-xs text-muted-foreground">
              {mockPosts.filter((p) => p.status === "PUBLISHED").length}{" "}
              published
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Evaluation Saya
            </CardTitle>
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-neutral-dark">
              {myEvaluations.length}
            </p>
            <p className="text-xs text-muted-foreground">
              laporan evaluation diterima
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Post Terbaru</CardTitle>
          <CardDescription>
            Aktivitas post terakhir di seluruh organisasi.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          {recentPosts.map((post) => (
            <Link
              key={post.id}
              href={`/dashboard/posts/${post.id}/edit`}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:opacity-80"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-neutral-dark">
                  {post.title}
                </p>
                <p className="text-xs text-muted-foreground">
                  {post.author.name} · {post.type}
                </p>
              </div>
              <PostStatusBadge status={post.status} />
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
