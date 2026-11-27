import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const PERMISSIONS = [
  'user:manage',
  'role:manage',
  'post:create',
  'post:edit_own',
  'post:edit_any',
  'post:delete_own',
  'post:delete_any',
  'post:publish',
  'evaluation:create',
  'evaluation:view_all',
  'evaluation:view_own',
  'profile:edit_own',
];

const ROLE_PERMISSIONS: Record<string, string[]> = {
  super_admin: PERMISSIONS,
  admin: ['user:manage', 'post:create', 'post:edit_any', 'post:delete_any', 'post:publish'],
  content_creator: ['post:create', 'post:edit_own', 'post:delete_own'],
  hr: ['evaluation:create', 'evaluation:view_all'],
  member: ['evaluation:view_own', 'profile:edit_own'],
};

const ROLE_DESCRIPTIONS: Record<string, string> = {
  super_admin: 'Kontrol penuh',
  admin: 'Pengurus inti',
  content_creator: 'Role khusus bisa bikin post',
  hr: 'Divisi HR',
  member: 'Default role semua akun',
};

async function main() {
  console.log('Seeding permissions...');
  for (const name of PERMISSIONS) {
    await prisma.permission.upsert({ where: { name }, update: {}, create: { name } });
  }

  console.log('Seeding roles...');
  for (const [roleName, permissionNames] of Object.entries(ROLE_PERMISSIONS)) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: { description: ROLE_DESCRIPTIONS[roleName] },
      create: { name: roleName, description: ROLE_DESCRIPTIONS[roleName] },
    });

    const permissions = await prisma.permission.findMany({ where: { name: { in: permissionNames } } });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: role.id, permissionId: permission.id })),
    });
  }

  console.log('Seeding default division...');
  await prisma.division.upsert({
    where: { name: 'Pengurus Inti' },
    update: {},
    create: { name: 'Pengurus Inti', description: 'Divisi default pengurus inti IATMI SM ITB' },
  });

  console.log('Seeding default super_admin account...');
  const superAdminEmail = process.env.SEED_SUPER_ADMIN_EMAIL ?? 'superadmin@iatmi.itb.ac.id';
  const superAdminPassword = process.env.SEED_SUPER_ADMIN_PASSWORD ?? 'ChangeMe123!';
  const passwordHash = await bcrypt.hash(superAdminPassword, 10);

  const superAdminRole = await prisma.role.findUniqueOrThrow({ where: { name: 'super_admin' } });

  const superAdmin = await prisma.user.upsert({
    where: { email: superAdminEmail },
    update: {},
    create: {
      name: 'Super Admin',
      email: superAdminEmail,
      passwordHash,
      isActive: true,
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: superAdmin.id, roleId: superAdminRole.id } },
    update: {},
    create: { userId: superAdmin.id, roleId: superAdminRole.id },
  });

  console.log(`Done. Super admin login: ${superAdminEmail} / ${superAdminPassword}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
