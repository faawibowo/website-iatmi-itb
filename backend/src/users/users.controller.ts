import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Permissions } from '../common/decorators/permissions.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { AuthUser } from '../common/types/auth-user.type.js';
import { AssignRoleDto } from './dto/assign-role.dto.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UsersService } from './users.service.js';

@Controller('users')
@UseGuards(RolesGuard, PermissionsGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles('admin', 'super_admin')
  findAll() {
    return this.usersService.findAll();
  }

  @Post()
  @Roles('admin', 'super_admin')
  @Permissions('user:manage')
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() currentUser: AuthUser) {
    this.assertSelfOrAdmin(id, currentUser);
    return this.usersService.findById(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateUserDto, @CurrentUser() currentUser: AuthUser) {
    this.assertSelfOrAdmin(id, currentUser);
    const isAdmin = currentUser.roles.some((role) => ['admin', 'super_admin'].includes(role));
    if (!isAdmin) {
      const { name, phone, avatarUrl } = dto;
      return this.usersService.update(id, { name, phone, avatarUrl });
    }
    return this.usersService.update(id, dto);
  }

  // TODO(kiya): endpoint upload foto profil — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Kiya) → "Tugas 3".
  //   POST /users/:id/avatar  (form-data, field "file", 1 gambar)
  //   Contoh yang bisa ditiru: method addMedia() di src/posts/posts.controller.ts
  //
  //   Kerangka (hapus komentar lalu lengkapi):
  //
  //   @Post(':id/avatar')
  //   @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } }))
  //   uploadAvatar(
  //     @Param('id') id: string,
  //     @UploadedFile() file: Express.Multer.File,
  //     @CurrentUser() currentUser: AuthUser,
  //   ) {
  //     this.assertSelfOrAdmin(id, currentUser);
  //     // TODO: tolak kalau file kosong atau bukan gambar (file.mimetype harus diawali 'image/') → BadRequestException
  //     // TODO: simpan pakai this.mediaService.saveFiles([file]) → ambil url-nya
  //     // TODO: return this.usersService.update(id, { avatarUrl: url })
  //   }
  //
  //   Jangan lupa: inject MediaService di constructor, dan import MediaModule di users.module.ts.

  @Post(':id/roles')
  @Roles('super_admin')
  assignRole(@Param('id') id: string, @Body() dto: AssignRoleDto) {
    return this.usersService.assignRole(id, dto.roleId);
  }

  @Delete(':id/roles/:roleId')
  @Roles('super_admin')
  removeRole(@Param('id') id: string, @Param('roleId') roleId: string) {
    return this.usersService.removeRole(id, roleId);
  }

  private assertSelfOrAdmin(targetId: string, currentUser: AuthUser) {
    const isAdmin = currentUser.roles.some((role) => ['admin', 'super_admin'].includes(role));
    if (!isAdmin && currentUser.id !== targetId) {
      throw new ForbiddenException('You cannot access this resource');
    }
  }
}
