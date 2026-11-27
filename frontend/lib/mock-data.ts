// Static placeholder data used until the NestJS backend (see CLAUDE.md) is
// wired up. Shapes mirror the Prisma models so swapping these for real
// `fetch("${NEXT_PUBLIC_API_URL}/...")` calls later should be close to a
// drop-in replacement.

import type {
  Evaluation,
  EventStatus,
  Post,
  Role,
  User,
} from "@/lib/types";
import { getEventStatus } from "@/lib/event-status";

export { getEventStatus };

const now = new Date();
const days = (n: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() + n);
  return d.toISOString();
};

export const mockAuthors = {
  admin: { id: "u-1", name: "Admin IATMI", division: "Pengurus Inti" },
  media: { id: "u-2", name: "Salsabila Putri", division: "Media & Kreatif" },
  eksternal: { id: "u-3", name: "Rafi Ardiansyah", division: "Eksternal" },
  hr: { id: "u-4", name: "Nadia Anggraini", division: "HR" },
};

export const mockPosts: Post[] = [
  {
    id: "p-1",
    authorId: mockAuthors.eksternal.id,
    author: mockAuthors.eksternal,
    type: "EVENT",
    title: "Petroleum Talk 2026: Energi Masa Depan",
    slug: "petroleum-talk-2026",
    content:
      "Petroleum Talk adalah acara tahunan IATMI SM ITB yang menghadirkan praktisi industri migas dan energi baru terbarukan untuk berdiskusi tentang masa depan energi Indonesia. Acara ini terbuka untuk seluruh mahasiswa Teknik Perminyakan dan umum.\n\nAgenda mencakup keynote speech, panel diskusi, dan sesi tanya jawab interaktif bersama narasumber dari perusahaan migas nasional dan internasional.",
    excerpt:
      "Diskusi panel bersama praktisi migas dan energi baru terbarukan membahas masa depan energi Indonesia.",
    status: "PUBLISHED",
    publishedAt: days(-10),
    media: [
      { id: "m-1", postId: "p-1", url: "", type: "image", order: 0 },
    ],
    event: {
      id: "e-1",
      postId: "p-1",
      startDate: days(14),
      endDate: days(14),
      location: "Aula Barat ITB",
    },
    createdAt: days(-12),
    updatedAt: days(-10),
  },
  {
    id: "p-2",
    authorId: mockAuthors.media.id,
    author: mockAuthors.media,
    type: "EVENT",
    title: "Field Trip Lapangan Migas Cepu",
    slug: "field-trip-cepu",
    content:
      "Field trip ke lapangan migas Cepu memberikan pengalaman langsung kepada anggota IATMI SM ITB untuk melihat operasi lapangan migas dari dekat, mulai dari proses eksplorasi hingga produksi.",
    excerpt:
      "Kunjungan langsung ke fasilitas produksi migas Cepu untuk anggota IATMI SM ITB.",
    status: "PUBLISHED",
    publishedAt: days(-30),
    media: [{ id: "m-2", postId: "p-2", url: "", type: "image", order: 0 }],
    event: {
      id: "e-2",
      postId: "p-2",
      startDate: days(-2),
      endDate: days(1),
      location: "Cepu, Jawa Tengah",
    },
    createdAt: days(-40),
    updatedAt: days(-30),
  },
  {
    id: "p-3",
    authorId: mockAuthors.admin.id,
    author: mockAuthors.admin,
    type: "EVENT",
    title: "Musyawarah Anggota Tahunan",
    slug: "musyawarah-anggota-tahunan",
    content:
      "Musyawarah Anggota Tahunan (MAT) merupakan forum tertinggi organisasi untuk mengevaluasi program kerja kepengurusan dan menetapkan arah kebijakan organisasi ke depan.",
    excerpt:
      "Forum evaluasi program kerja dan penetapan arah kebijakan organisasi.",
    status: "PUBLISHED",
    publishedAt: days(-60),
    media: [{ id: "m-3", postId: "p-3", url: "", type: "image", order: 0 }],
    event: {
      id: "e-3",
      postId: "p-3",
      startDate: days(-45),
      endDate: days(-45),
      location: "Ruang Sidang Teknik Perminyakan ITB",
    },
    createdAt: days(-70),
    updatedAt: days(-60),
  },
  {
    id: "p-4",
    authorId: mockAuthors.eksternal.id,
    author: mockAuthors.eksternal,
    type: "EVENT",
    title: "Workshop Reservoir Engineering Dasar",
    slug: "workshop-reservoir-engineering-dasar",
    content:
      "Workshop ini membekali anggota baru dengan pemahaman dasar reservoir engineering, mulai dari konsep sifat batuan dan fluida reservoir hingga perhitungan cadangan sederhana.",
    excerpt:
      "Pembekalan dasar reservoir engineering untuk anggota baru IATMI SM ITB.",
    status: "PUBLISHED",
    publishedAt: days(-5),
    media: [{ id: "m-4", postId: "p-4", url: "", type: "image", order: 0 }],
    event: {
      id: "e-4",
      postId: "p-4",
      startDate: days(30),
      endDate: days(30),
      location: "Online (Zoom)",
    },
    createdAt: days(-8),
    updatedAt: days(-5),
  },
  {
    id: "p-5",
    authorId: mockAuthors.media.id,
    author: mockAuthors.media,
    type: "ARTICLE",
    title: "Transisi Energi: Peluang dan Tantangan bagi Insinyur Perminyakan",
    slug: "transisi-energi-peluang-dan-tantangan",
    content:
      "Transisi energi menuju sumber energi rendah karbon membuka peluang baru bagi insinyur perminyakan untuk berkontribusi di sektor panas bumi, carbon capture, dan hidrogen. Artikel ini membahas bagaimana kompetensi teknik perminyakan tetap relevan di tengah perubahan lanskap energi global.",
    excerpt:
      "Bagaimana kompetensi teknik perminyakan tetap relevan di tengah transisi energi global.",
    status: "PUBLISHED",
    publishedAt: days(-3),
    media: [],
    event: null,
    createdAt: days(-4),
    updatedAt: days(-3),
  },
  {
    id: "p-6",
    authorId: mockAuthors.eksternal.id,
    author: mockAuthors.eksternal,
    type: "ARTICLE",
    title: "Mengenal Enhanced Oil Recovery (EOR) dan Penerapannya",
    slug: "mengenal-enhanced-oil-recovery",
    content:
      "Enhanced Oil Recovery (EOR) adalah serangkaian teknik untuk meningkatkan perolehan minyak dari reservoir yang telah melewati tahap produksi primer dan sekunder. Metode ini mencakup injeksi kimia, injeksi gas, dan metode termal.",
    excerpt:
      "Serangkaian teknik untuk meningkatkan perolehan minyak dari reservoir tua.",
    status: "PUBLISHED",
    publishedAt: days(-18),
    media: [],
    event: null,
    createdAt: days(-20),
    updatedAt: days(-18),
  },
  {
    id: "p-7",
    authorId: mockAuthors.hr.id,
    author: mockAuthors.hr,
    type: "ARTICLE",
    title: "Tips Wawancara Kerja di Perusahaan Migas",
    slug: "tips-wawancara-kerja-migas",
    content:
      "Persiapan wawancara kerja di industri migas memerlukan pemahaman teknis sekaligus soft skill yang matang. Berikut beberapa tips dari alumni IATMI SM ITB yang telah berkarier di berbagai perusahaan migas nasional dan internasional.",
    excerpt:
      "Tips persiapan wawancara kerja dari alumni IATMI SM ITB di industri migas.",
    status: "PUBLISHED",
    publishedAt: days(-25),
    media: [],
    event: null,
    createdAt: days(-26),
    updatedAt: days(-25),
  },
  {
    id: "p-8",
    authorId: mockAuthors.media.id,
    author: mockAuthors.media,
    type: "IMAGE",
    title: "Dokumentasi Petroleum Talk 2025",
    slug: "dokumentasi-petroleum-talk-2025",
    content: "Galeri dokumentasi kegiatan Petroleum Talk 2025.",
    status: "PUBLISHED",
    publishedAt: days(-200),
    media: [
      { id: "m-8a", postId: "p-8", url: "", type: "image", order: 0 },
      { id: "m-8b", postId: "p-8", url: "", type: "image", order: 1 },
    ],
    event: null,
    createdAt: days(-201),
    updatedAt: days(-200),
  },
  {
    id: "p-9",
    authorId: mockAuthors.admin.id,
    author: mockAuthors.admin,
    type: "EVENT",
    title: "Rapat Kerja Divisi (Draft)",
    slug: "rapat-kerja-divisi-draft",
    content: "Draft agenda rapat kerja divisi, belum dipublikasikan.",
    status: "DRAFT",
    publishedAt: null,
    media: [],
    event: {
      id: "e-9",
      postId: "p-9",
      startDate: days(20),
      endDate: days(20),
      location: "Sekretariat IATMI SM ITB",
    },
    createdAt: days(-1),
    updatedAt: days(-1),
  },
];

export function getPublishedPosts(type?: Post["type"]) {
  return mockPosts.filter(
    (p) => p.status === "PUBLISHED" && (!type || p.type === type)
  );
}

export function getPostBySlug(slug: string) {
  return mockPosts.find((p) => p.slug === slug);
}

export function getEventPosts(status?: EventStatus) {
  const events = getPublishedPosts("EVENT").filter((p) => p.event);
  if (!status) return events;
  return events.filter((p) => getEventStatus(p.event!) === status);
}

// --- Member area mock data -------------------------------------------------

export const mockUsers: User[] = [
  {
    id: "u-1",
    name: "Admin IATMI",
    email: "admin@iatmi-sm-itb.org",
    nim: "12222001",
    phone: "081200000001",
    isActive: true,
    division: "Pengurus Inti",
    roles: ["super_admin"],
    createdAt: days(-400),
  },
  {
    id: "u-2",
    name: "Salsabila Putri",
    email: "salsabila@iatmi-sm-itb.org",
    nim: "12222045",
    phone: "081200000002",
    isActive: true,
    division: "Media & Kreatif",
    roles: ["content_creator", "member"],
    createdAt: days(-300),
  },
  {
    id: "u-3",
    name: "Rafi Ardiansyah",
    email: "rafi@iatmi-sm-itb.org",
    nim: "12222012",
    phone: "081200000003",
    isActive: true,
    division: "Eksternal",
    roles: ["content_creator", "member"],
    createdAt: days(-280),
  },
  {
    id: "u-4",
    name: "Nadia Anggraini",
    email: "nadia@iatmi-sm-itb.org",
    nim: "12222030",
    phone: "081200000004",
    isActive: true,
    division: "HR",
    roles: ["hr", "member"],
    createdAt: days(-260),
  },
  {
    id: "u-5",
    name: "Bagas Wicaksono",
    email: "bagas@iatmi-sm-itb.org",
    nim: "12223011",
    phone: "081200000005",
    isActive: false,
    division: null,
    roles: ["member"],
    createdAt: days(-120),
  },
];

export const mockRoles: Role[] = [
  {
    id: "r-1",
    name: "super_admin",
    description: "Kontrol penuh atas seluruh sistem",
    permissions: ["*"],
    memberCount: 1,
  },
  {
    id: "r-2",
    name: "admin",
    description: "Pengurus inti",
    permissions: [
      "user:manage",
      "post:create",
      "post:edit_any",
      "post:delete_any",
      "post:publish",
    ],
    memberCount: 3,
  },
  {
    id: "r-3",
    name: "content_creator",
    description: "Bisa membuat & mengelola post milik sendiri",
    permissions: ["post:create", "post:edit_own", "post:delete_own"],
    memberCount: 6,
  },
  {
    id: "r-4",
    name: "hr",
    description: "Divisi HR — mengelola evaluation report",
    permissions: ["evaluation:create", "evaluation:view_all"],
    memberCount: 2,
  },
  {
    id: "r-5",
    name: "member",
    description: "Role default seluruh akun",
    permissions: ["evaluation:view_own", "profile:edit_own"],
    memberCount: 42,
  },
];

export const mockEvaluations: Evaluation[] = [
  {
    id: "ev-1",
    memberId: "u-2",
    memberName: "Salsabila Putri",
    evaluatorId: "u-4",
    evaluatorName: "Nadia Anggraini",
    period: "2026-Semester-1",
    score: 88,
    notes: "Kontribusi konten media sangat aktif dan konsisten.",
    status: "SUBMITTED",
    createdAt: days(-20),
  },
  {
    id: "ev-2",
    memberId: "u-3",
    memberName: "Rafi Ardiansyah",
    evaluatorId: "u-4",
    evaluatorName: "Nadia Anggraini",
    period: "2026-Semester-1",
    score: 75,
    notes: "Perlu ditingkatkan dalam ketepatan waktu pelaporan kegiatan.",
    status: "SUBMITTED",
    createdAt: days(-20),
  },
  {
    id: "ev-3",
    memberId: "u-5",
    memberName: "Bagas Wicaksono",
    evaluatorId: "u-4",
    evaluatorName: "Nadia Anggraini",
    period: "2026-Semester-1",
    score: null,
    notes: null,
    status: "DRAFT",
    createdAt: days(-2),
  },
];

// Represents the currently "logged in" member for dashboard mock views.
// There is no auth wired up yet — this stands in for `/auth/me`.
export const currentMockUser = mockUsers[0];
