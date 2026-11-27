import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { type Prisma, PostStatus, PostType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { slugifyTitle } from '../common/utils/slug.util.js';
import type { AuthUser } from '../common/types/auth-user.type.js';
import type { CreatePostDto } from './dto/create-post.dto.js';
import type { UpdatePostDto } from './dto/update-post.dto.js';

const postInclude = {
  media: { orderBy: { order: 'asc' } },
  event: true,
  author: { select: { id: true, name: true, avatarUrl: true } },
} as const;

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  findPublished(type?: PostType) {
    return this.prisma.post.findMany({
      where: { status: PostStatus.PUBLISHED, ...(type ? { type } : {}) },
      include: postInclude,
      orderBy: { publishedAt: 'desc' },
    });
  }

  async findPublishedBySlug(slug: string) {
    const post = await this.prisma.post.findFirst({
      where: { slug, status: PostStatus.PUBLISHED },
      include: postInclude,
    });
    if (!post) {
      throw new NotFoundException('Post not found');
    }
    return post;
  }

  findMine(currentUser: AuthUser) {
    const isAdmin = currentUser.roles.some((role) => ['admin', 'super_admin'].includes(role));
    return this.prisma.post.findMany({
      where: isAdmin ? {} : { authorId: currentUser.id },
      include: postInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByIdOrThrow(id: string) {
    const post = await this.prisma.post.findUnique({ where: { id }, include: postInclude });
    if (!post) {
      throw new NotFoundException('Post not found');
    }
    return post;
  }

  async create(dto: CreatePostDto, authorId: string) {
    if (dto.type === PostType.EVENT && !dto.startDate) {
      throw new BadRequestException('startDate is required for event posts');
    }

    const slug = await this.generateUniqueSlug(dto.title);
    const status = dto.status ?? PostStatus.DRAFT;

    return this.prisma.post.create({
      data: {
        authorId,
        type: dto.type,
        title: dto.title,
        slug,
        content: dto.content,
        status,
        publishedAt: status === PostStatus.PUBLISHED ? new Date() : null,
        media: dto.mediaUrls?.length
          ? { create: dto.mediaUrls.map((url, order) => ({ url, type: 'image', order })) }
          : undefined,
        event:
          dto.type === PostType.EVENT
            ? {
                create: {
                  startDate: new Date(dto.startDate as string),
                  endDate: dto.endDate ? new Date(dto.endDate) : null,
                  location: dto.location,
                },
              }
            : undefined,
      },
      include: postInclude,
    });
  }

  async update(id: string, dto: UpdatePostDto, currentUser: AuthUser) {
    const post = await this.findByIdOrThrow(id);
    this.assertCanModify(post, currentUser, 'edit');

    const data: Prisma.PostUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.content !== undefined) data.content = dto.content;
    if (dto.status !== undefined) {
      data.status = dto.status;
      if (dto.status === PostStatus.PUBLISHED && !post.publishedAt) {
        data.publishedAt = new Date();
      }
    }
    await this.prisma.post.update({ where: { id }, data });

    if (post.type === PostType.EVENT && (dto.startDate || dto.endDate !== undefined || dto.location !== undefined)) {
      await this.prisma.event.update({
        where: { postId: id },
        data: {
          ...(dto.startDate ? { startDate: new Date(dto.startDate) } : {}),
          ...(dto.endDate !== undefined ? { endDate: dto.endDate ? new Date(dto.endDate) : null } : {}),
          ...(dto.location !== undefined ? { location: dto.location } : {}),
        },
      });
    }

    return this.findByIdOrThrow(id);
  }

  async remove(id: string, currentUser: AuthUser) {
    const post = await this.findByIdOrThrow(id);
    this.assertCanModify(post, currentUser, 'delete');
    await this.prisma.post.delete({ where: { id } });
    return { success: true };
  }

  async addMedia(id: string, currentUser: AuthUser, files: { url: string; type: string }[]) {
    const post = await this.findByIdOrThrow(id);
    this.assertCanModify(post, currentUser, 'edit');
    const existingCount = post.media.length;
    await this.prisma.postMedia.createMany({
      data: files.map((file, index) => ({ postId: id, url: file.url, type: file.type, order: existingCount + index })),
    });
    return this.findByIdOrThrow(id);
  }

  private async generateUniqueSlug(title: string) {
    const base = slugifyTitle(title);
    let slug = base;
    let counter = 1;
    while (await this.prisma.post.findUnique({ where: { slug } })) {
      slug = `${base}-${counter++}`;
    }
    return slug;
  }

  private assertCanModify(post: { authorId: string }, currentUser: AuthUser, action: 'edit' | 'delete') {
    const isOwner = post.authorId === currentUser.id;
    const anyPermission = action === 'edit' ? 'post:edit_any' : 'post:delete_any';
    const ownPermission = action === 'edit' ? 'post:edit_own' : 'post:delete_own';
    const canAny = currentUser.permissions.includes(anyPermission);
    const canOwn = isOwner && currentUser.permissions.includes(ownPermission);
    if (!canAny && !canOwn) {
      throw new ForbiddenException('You cannot modify this post');
    }
  }
}
