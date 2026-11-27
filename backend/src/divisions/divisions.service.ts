import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DivisionsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.division.findMany({ orderBy: { name: 'asc' } });
  }

  async findById(id: string) {
    const division = await this.prisma.division.findUnique({ where: { id } });
    if (!division) {
      throw new NotFoundException('Division not found');
    }
    return division;
  }

  create(data: { name: string; description?: string }) {
    return this.prisma.division.create({ data });
  }

  async update(id: string, data: { name?: string; description?: string }) {
    await this.findById(id);
    return this.prisma.division.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.findById(id);
    await this.prisma.division.delete({ where: { id } });
  }
}
