// Demo content seed — populates realistic IATMI SM ITB events/articles so the
// public pages have something to show. Safe to re-run: skips any post whose
// slug already exists. Run `prisma:seed` first (roles/permissions/super_admin).
import { PrismaClient, PostStatus, PostType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const now = new Date();
function daysFromNow(n: number): Date {
  const d = new Date(now);
  d.setDate(d.getDate() + n);
  return d;
}
function cover(seed: string, w = 900, h = 600) {
  return `https://picsum.photos/seed/${seed}/${w}/${h}`;
}

const DIVISIONS = [
  { name: 'Media & Kreatif', description: 'Divisi konten, publikasi, dan dokumentasi' },
  { name: 'Eksternal', description: 'Divisi kerja sama & hubungan eksternal' },
  { name: 'HR', description: 'Divisi pengelolaan SDM anggota' },
];

const DEMO_USERS = [
  {
    key: 'media',
    name: 'Salsabila Putri',
    email: 'salsabila@iatmi-sm-itb.org',
    nim: '12222045',
    division: 'Media & Kreatif',
    roles: ['content_creator', 'member'],
  },
  {
    key: 'eksternal',
    name: 'Rafi Ardiansyah',
    email: 'rafi@iatmi-sm-itb.org',
    nim: '12222012',
    division: 'Eksternal',
    roles: ['content_creator', 'member'],
  },
  {
    key: 'hr',
    name: 'Nadia Anggraini',
    email: 'nadia@iatmi-sm-itb.org',
    nim: '12222030',
    division: 'HR',
    roles: ['hr', 'member'],
  },
] as const;

async function main() {
  console.log('Seeding demo divisions...');
  for (const division of DIVISIONS) {
    await prisma.division.upsert({ where: { name: division.name }, update: {}, create: division });
  }

  console.log('Seeding demo authors...');
  const authorIds: Record<string, string> = {};
  const defaultPasswordHash = await bcrypt.hash('Member123!', 10);
  for (const demoUser of DEMO_USERS) {
    const division = await prisma.division.findUniqueOrThrow({ where: { name: demoUser.division } });
    const roles = await prisma.role.findMany({ where: { name: { in: [...demoUser.roles] } } });

    const user = await prisma.user.upsert({
      where: { email: demoUser.email },
      update: {},
      create: {
        name: demoUser.name,
        email: demoUser.email,
        passwordHash: defaultPasswordHash,
        nim: demoUser.nim,
        divisionId: division.id,
        isActive: true,
      },
    });

    for (const role of roles) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId: role.id } },
        update: {},
        create: { userId: user.id, roleId: role.id },
      });
    }
    authorIds[demoUser.key] = user.id;
  }

  const superAdmin = await prisma.user.findUniqueOrThrow({
    where: { email: process.env.SEED_SUPER_ADMIN_EMAIL ?? 'superadmin@iatmi.itb.ac.id' },
  });
  authorIds.admin = superAdmin.id;

  console.log('Seeding demo posts...');

  const posts = [
    {
      slug: 'petroleum-talk-2026',
      type: PostType.EVENT,
      title: 'Petroleum Talk 2026: Energi Masa Depan',
      content:
        'Petroleum Talk adalah acara tahunan IATMI SM ITB yang menghadirkan praktisi industri migas dan energi baru terbarukan untuk berdiskusi tentang masa depan energi Indonesia. Acara ini terbuka untuk seluruh mahasiswa Teknik Perminyakan dan umum.\n\nAgenda mencakup keynote speech, panel diskusi, dan sesi tanya jawab interaktif bersama narasumber dari perusahaan migas nasional dan internasional.',
      authorKey: 'eksternal',
      publishedAt: daysFromNow(-10),
      event: { startDate: daysFromNow(14), endDate: daysFromNow(14), location: 'Aula Barat ITB' },
      mediaCount: 1,
    },
    {
      slug: 'field-trip-cepu',
      type: PostType.EVENT,
      title: 'Field Trip Lapangan Migas Cepu',
      content:
        'Field trip ke lapangan migas Cepu memberikan pengalaman langsung kepada anggota IATMI SM ITB untuk melihat operasi lapangan migas dari dekat, mulai dari proses eksplorasi hingga produksi.',
      authorKey: 'media',
      publishedAt: daysFromNow(-30),
      event: { startDate: daysFromNow(-2), endDate: daysFromNow(1), location: 'Cepu, Jawa Tengah' },
      mediaCount: 1,
    },
    {
      slug: 'musyawarah-anggota-tahunan',
      type: PostType.EVENT,
      title: 'Musyawarah Anggota Tahunan',
      content:
        'Musyawarah Anggota Tahunan (MAT) merupakan forum tertinggi organisasi untuk mengevaluasi program kerja kepengurusan dan menetapkan arah kebijakan organisasi ke depan.',
      authorKey: 'admin',
      publishedAt: daysFromNow(-60),
      event: {
        startDate: daysFromNow(-45),
        endDate: daysFromNow(-45),
        location: 'Ruang Sidang Teknik Perminyakan ITB',
      },
      mediaCount: 1,
    },
    {
      slug: 'workshop-reservoir-engineering-dasar',
      type: PostType.EVENT,
      title: 'Workshop Reservoir Engineering Dasar',
      content:
        'Workshop ini membekali anggota baru dengan pemahaman dasar reservoir engineering, mulai dari konsep sifat batuan dan fluida reservoir hingga perhitungan cadangan sederhana.',
      authorKey: 'eksternal',
      publishedAt: daysFromNow(-5),
      event: { startDate: daysFromNow(30), endDate: daysFromNow(30), location: 'Online (Zoom)' },
      mediaCount: 1,
    },
    {
      slug: 'transisi-energi-peluang-dan-tantangan',
      type: PostType.ARTICLE,
      title: 'Transisi Energi: Peluang dan Tantangan bagi Insinyur Perminyakan',
      content:
        'Transisi energi menuju sumber energi rendah karbon membuka peluang baru bagi insinyur perminyakan untuk berkontribusi di sektor panas bumi, carbon capture, dan hidrogen. Artikel ini membahas bagaimana kompetensi teknik perminyakan tetap relevan di tengah perubahan lanskap energi global.',
      authorKey: 'media',
      publishedAt: daysFromNow(-3),
      mediaCount: 1,
    },
    {
      slug: 'mengenal-enhanced-oil-recovery',
      type: PostType.ARTICLE,
      title: 'Mengenal Enhanced Oil Recovery (EOR) dan Penerapannya',
      content:
        'Enhanced Oil Recovery (EOR) adalah serangkaian teknik untuk meningkatkan perolehan minyak dari reservoir yang telah melewati tahap produksi primer dan sekunder. Metode ini mencakup injeksi kimia, injeksi gas, dan metode termal.',
      authorKey: 'eksternal',
      publishedAt: daysFromNow(-18),
      mediaCount: 1,
    },
    {
      slug: 'tips-wawancara-kerja-migas',
      type: PostType.ARTICLE,
      title: 'Tips Wawancara Kerja di Perusahaan Migas',
      content:
        'Persiapan wawancara kerja di industri migas memerlukan pemahaman teknis sekaligus soft skill yang matang. Berikut beberapa tips dari alumni IATMI SM ITB yang telah berkarier di berbagai perusahaan migas nasional dan internasional.',
      authorKey: 'hr',
      publishedAt: daysFromNow(-25),
      mediaCount: 1,
    },
    {
      slug: 'dokumentasi-petroleum-talk-2025',
      type: PostType.IMAGE,
      title: 'Dokumentasi Petroleum Talk 2025',
      content: 'Galeri dokumentasi kegiatan Petroleum Talk 2025.',
      authorKey: 'media',
      publishedAt: daysFromNow(-200),
      mediaCount: 4,
    },
    {
      slug: 'rapat-kerja-divisi-draft',
      type: PostType.EVENT,
      title: 'Rapat Kerja Divisi (Draft)',
      content: 'Draft agenda rapat kerja divisi, belum dipublikasikan.',
      authorKey: 'admin',
      status: PostStatus.DRAFT,
      event: { startDate: daysFromNow(20), endDate: daysFromNow(20), location: 'Sekretariat IATMI SM ITB' },
      mediaCount: 0,
    },
  ] as const;

  for (const post of posts) {
    const exists = await prisma.post.findUnique({ where: { slug: post.slug } });
    if (exists) {
      console.log(`  skip (exists): ${post.slug}`);
      continue;
    }

    const status = 'status' in post && post.status ? post.status : PostStatus.PUBLISHED;
    const mediaCount = post.mediaCount ?? 0;

    await prisma.post.create({
      data: {
        authorId: authorIds[post.authorKey],
        type: post.type,
        title: post.title,
        slug: post.slug,
        content: post.content,
        status,
        publishedAt: status === PostStatus.PUBLISHED ? (post.publishedAt ?? new Date()) : null,
        media:
          mediaCount > 0
            ? {
                create: Array.from({ length: mediaCount }, (_, i) => ({
                  url: cover(`${post.slug}-${i}`),
                  type: 'image',
                  order: i,
                })),
              }
            : undefined,
        event: 'event' in post && post.event ? { create: post.event } : undefined,
      },
    });
    console.log(`  created: ${post.slug}`);
  }

  console.log('Demo seed done.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
