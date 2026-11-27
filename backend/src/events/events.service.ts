import { Injectable, NotFoundException } from '@nestjs/common';
import { PostStatus, PostType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { computeEventStatus, type EventStatus } from '../common/utils/event-status.util.js';

const eventInclude = {
  post: {
    include: {
      media: { orderBy: { order: 'asc' as const } },
      author: { select: { id: true, name: true, avatarUrl: true } },
    },
  },
} as const;

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async findAll(status?: EventStatus) {
    const events = await this.prisma.event.findMany({
      where: { post: { status: PostStatus.PUBLISHED, type: PostType.EVENT } },
      include: eventInclude,
      orderBy: { startDate: 'asc' },
    });

    const now = new Date();
    const withStatus = events.map((event) => ({
      ...event,
      status: computeEventStatus(event.startDate, event.endDate, now),
    }));

    return status ? withStatus.filter((event) => event.status === status) : withStatus;
  }

  async findBySlug(slug: string) {
    const event = await this.prisma.event.findFirst({
      where: { post: { slug, status: PostStatus.PUBLISHED, type: PostType.EVENT } },
      include: eventInclude,
    });
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    return { ...event, status: computeEventStatus(event.startDate, event.endDate) };
  }
}
