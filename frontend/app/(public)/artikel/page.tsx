// TODO(lead): ganti PaginationStub dengan pagination asli (?page=&limit= dari backend) — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Lead) → "Pagination".
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { ArtikelExplorer } from "@/components/artikel/artikel-explorer";
import { PaginationStub } from "@/components/shared/pagination-stub";
import { fetchPosts } from "@/lib/public-api";
import { apiPostToPost } from "@/lib/api-types";

export default async function ArtikelPage() {
  // Articles are the primary content here, but IMAGE-type gallery posts
  // (e.g. event documentation) are public content too and have nowhere
  // else to be browsed from, so fold them into the same listing.
  const [articlesRaw, galleriesRaw] = await Promise.all([
    fetchPosts("ARTICLE"),
    fetchPosts("IMAGE"),
  ]);

  const articles = [...articlesRaw, ...galleriesRaw]
    .map(apiPostToPost)
    .sort((a, b) => {
      const aDate = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const bDate = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return bDate - aDate;
    });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Breadcrumbs items={[{ label: "Artikel" }]} />

      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-secondary">
          Artikel
        </p>
        <h1 className="mt-1 font-display text-3xl italic text-neutral-dark sm:text-4xl">
          Wawasan &amp; Artikel
        </h1>
        <p className="mt-3 text-muted-foreground">
          Tulisan seputar industri migas, energi, dan perkembangan keilmuan
          teknik perminyakan dari anggota IATMI SM ITB.
        </p>
      </div>

      <ArtikelExplorer articles={articles} />

      <PaginationStub />
    </div>
  );
}
