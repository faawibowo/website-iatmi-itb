import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateRoleDto } from './dto/create-role.dto.js';
import type { UpdateRoleDto } from './dto/update-role.dto.js';

const roleInclude = { rolePermissions: { include: { permission: true } } } as const;

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.role.findMany({ include: roleInclude, orderBy: { name: 'asc' } });
  }

  async findById(id: string) {
    const role = await this.prisma.role.findUnique({ where: { id }, include: roleInclude });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return role;
  }

  findAllPermissions() {
    return this.prisma.permission.findMany({ orderBy: { name: 'asc' } });
  }

  async create(dto: CreateRoleDto) {
    const existing = await this.prisma.role.findUnique({ where: { name: dto.name } });
    if (existing) {
      throw new ConflictException('Role already exists');
    }
    const permissions = dto.permissionNames?.length
      ? await this.prisma.permission.findMany({ where: { name: { in: dto.permissionNames } } })
      : [];

    return this.prisma.role.create({
      data: {
        name: dto.name,
        description: dto.description,
        rolePermissions: { create: permissions.map((p) => ({ permissionId: p.id })) },
      },
      include: roleInclude,
    });
  }

  async update(id: string, dto: UpdateRoleDto) {
    await this.findById(id);

    if (dto.permissionNames) {
      const permissions = await this.prisma.permission.findMany({
        where: { name: { in: dto.permissionNames } },
      });
      await this.prisma.rolePermission.deleteMany({ where: { roleId: id } });
      await this.prisma.rolePermission.createMany({
        data: permissions.map((p) => ({ roleId: id, permissionId: p.id })),
      });
    }

    return this.prisma.role.update({
      where: { id },
      data: { description: dto.description },
      include: roleInclude,
    });
  }
}
