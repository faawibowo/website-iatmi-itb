import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthUser } from '../common/types/auth-user.type.js';
import type { CreateEvaluationDto } from './dto/create-evaluation.dto.js';
import type { UpdateEvaluationDto } from './dto/update-evaluation.dto.js';

const evaluationInclude = {
  member: { select: { id: true, name: true, email: true, avatarUrl: true } },
  evaluator: { select: { id: true, name: true, email: true } },
} as const;

const PRIVILEGED_ROLES = ['hr', 'admin', 'super_admin'];

@Injectable()
export class EvaluationsService {
  constructor(private prisma: PrismaService) {}

  findAll(currentUser: AuthUser, memberId?: string) {
    const isPrivileged =
      currentUser.roles.some((role) => PRIVILEGED_ROLES.includes(role)) ||
      currentUser.permissions.includes('evaluation:view_all');

    if (!isPrivileged) {
      return this.prisma.evaluation.findMany({
        where: { memberId: currentUser.id },
        include: evaluationInclude,
        orderBy: { createdAt: 'desc' },
      });
    }

    return this.prisma.evaluation.findMany({
      where: memberId ? { memberId } : undefined,
      include: evaluationInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, currentUser: AuthUser) {
    const evaluation = await this.prisma.evaluation.findUnique({ where: { id }, include: evaluationInclude });
    if (!evaluation) {
      throw new NotFoundException('Evaluation not found');
    }
    const isPrivileged = currentUser.roles.some((role) => PRIVILEGED_ROLES.includes(role));
    if (!isPrivileged && evaluation.memberId !== currentUser.id) {
      throw new ForbiddenException('You cannot view this evaluation');
    }
    return evaluation;
  }

  create(dto: CreateEvaluationDto, evaluatorId: string) {
    return this.prisma.evaluation.create({
      data: {
        memberId: dto.memberId,
        evaluatorId,
        period: dto.period,
        score: dto.score,
        notes: dto.notes,
        status: dto.status,
      },
      include: evaluationInclude,
    });
  }

  async update(id: string, dto: UpdateEvaluationDto, currentUser: AuthUser) {
    const evaluation = await this.prisma.evaluation.findUnique({ where: { id } });
    if (!evaluation) {
      throw new NotFoundException('Evaluation not found');
    }
    const isSuperAdmin = currentUser.roles.includes('super_admin');
    const isCreator = evaluation.evaluatorId === currentUser.id;
    if (!isSuperAdmin && !isCreator) {
      throw new ForbiddenException('Only the evaluator who created this report or a super_admin can edit it');
    }
    return this.prisma.evaluation.update({ where: { id }, data: dto, include: evaluationInclude });
  }
}
