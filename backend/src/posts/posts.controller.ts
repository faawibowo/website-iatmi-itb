import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { PostType } from '@prisma/client';
import { memoryStorage } from 'multer';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Permissions } from '../common/decorators/permissions.decorator.js';
import { Public } from '../common/decorators/public.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { AuthUser } from '../common/types/auth-user.type.js';
import { MediaService } from '../media/media.service.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
import { PostsService } from './posts.service.js';

@Controller('posts')
@UseGuards(RolesGuard, PermissionsGuard)
export class PostsController {
  constructor(
    private postsService: PostsService,
    private mediaService: MediaService,
  ) {}

  // TODO(kiya): tambahkan pagination (?page=&limit=) — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Kiya) → "Tugas 2".
  //   Bikin ListPostsQueryDto (extends PaginationQueryDto + field `type`), ganti parameter jadi
  //   `@Query() query: ListPostsQueryDto` — JANGAN gabung `@Query('type')` dengan `@Query()` karena
  //   forbidNonWhitelisted akan menolak ?type=. Di service pakai `skip`/`take` Prisma + `prisma.post.count()`.
  @Public()
  @Get()
  findPublished(@Query('type') type?: PostType) {
    return this.postsService.findPublished(type);
  }

  @Get('mine')
  @Roles('content_creator', 'admin', 'super_admin')
  findMine(@CurrentUser() user: AuthUser) {
    return this.postsService.findMine(user);
  }

  @Public()
  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.postsService.findPublishedBySlug(slug);
  }

  @Post()
  @Permissions('post:create')
  create(@Body() dto: CreatePostDto, @CurrentUser() user: AuthUser) {
    return this.postsService.create(dto, user.id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePostDto, @CurrentUser() user: AuthUser) {
    return this.postsService.update(id, dto, user);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.postsService.remove(id, user);
  }

  @Post(':id/media')
  @UseInterceptors(FilesInterceptor('files', 10, { storage: memoryStorage() }))
  addMedia(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUser() user: AuthUser,
  ) {
    const saved = this.mediaService.saveFiles(files ?? []);
    return this.postsService.addMedia(id, user, saved);
  }
}
