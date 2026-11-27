import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthUser } from '../common/types/auth-user.type.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';

const SALT_ROUNDS = 10;

const userListSelect = {
  id: true,
  name: true,
  email: true,
  nim: true,
  phone: true,
  avatarUrl: true,
  isActive: true,
  divisionId: true,
  division: true,
  createdAt: true,
  updatedAt: true,
  userRoles: { include: { role: true } },
} as const;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({ select: userListSelect, orderBy: { createdAt: 'desc' } });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: userListSelect });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async create(dto: CreateUserDto) {
    const existing = await this.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    const roleNames = dto.roleNames && dto.roleNames.length > 0 ? dto.roleNames : ['member'];
    const roles = await this.prisma.role.findMany({ where: { name: { in: roleNames } } });

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
        nim: dto.nim,
        phone: dto.phone,
        divisionId: dto.divisionId,
        isActive: dto.isActive ?? true,
        userRoles: {
          create: roles.map((role) => ({ roleId: role.id })),
        },
      },
      select: userListSelect,
    });
    return user;
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findById(id);
    return this.prisma.user.update({ where: { id }, data: dto, select: userListSelect });
  }

  async assignRole(userId: string, roleId: string) {
    await this.findById(userId);
    const role = await this.prisma.role.findUnique({ where: { id: roleId } });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    await this.prisma.userRole.upsert({
      where: { userId_roleId: { userId, roleId } },
      create: { userId, roleId },
      update: {},
    });
    return this.findById(userId);
  }

  async removeRole(userId: string, roleId: string) {
    await this.findById(userId);
    await this.prisma.userRole.deleteMany({ where: { userId, roleId } });
    return this.findById(userId);
  }

  async getAuthProfile(userId: string): Promise<AuthUser | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: { include: { rolePermissions: { include: { permission: true } } } },
          },
        },
      },
    });
    if (!user || !user.isActive) {
      return null;
    }

    const roles = user.userRoles.map((ur) => ur.role.name);
    const permissionSet = new Set<string>();
    for (const userRole of user.userRoles) {
      for (const rolePermission of userRole.role.rolePermissions) {
        permissionSet.add(rolePermission.permission.name);
      }
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      roles,
      permissions: Array.from(permissionSet),
    };
  }
}
