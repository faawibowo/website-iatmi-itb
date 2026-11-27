// TODO(rafli): ganti mock data dengan GET /posts/mine + DELETE /posts/:id — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Rafli) → "Posts".
// Pakai standar bersama: useApiQuery/useApi/toastApiError dari lib/api.ts, skeleton & ErrorState dari components/shared/loading-states.
import Link from "next/link";
import { Pencil } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { PostStatusBadge } from "@/components/shared/status-badge";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { mockPosts } from "@/lib/mock-data";

export default function PostsPage() {
  const posts = mockPosts;

  return (
    <div>
      <PageHeader
        title="Kelola Post"
        description="Event, artikel, dan galeri gambar yang kamu (atau tim) buat."
        actionLabel="Tambah Post"
        actionHref="/dashboard/posts/new"
      />

      <div className="mb-4 max-w-sm">
        <Input placeholder="Cari judul post..." disabled />
      </div>

      {posts.length === 0 ? (
        <EmptyState
          title="Belum ada post"
          description="Mulai buat event, artikel, atau galeri gambar pertamamu."
          actionLabel="Tambah Post"
          actionHref="/dashboard/posts/new"
        />
      ) : (
        <div className="rounded-lg border border-border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead>Tipe</TableHead>
                <TableHead>Penulis</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((post) => (
                <TableRow key={post.id}>
                  <TableCell className="max-w-xs truncate font-medium">
                    {post.title}
                  </TableCell>
                  <TableCell>{post.type}</TableCell>
                  <TableCell>{post.author.name}</TableCell>
                  <TableCell>
                    <PostStatusBadge status={post.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/dashboard/posts/${post.id}/edit`}>
                          <Pencil className="h-4 w-4" />
                        </Link>
                      </Button>
                      <ConfirmDeleteDialog itemLabel={`post "${post.title}"`} />
                    </div>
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
