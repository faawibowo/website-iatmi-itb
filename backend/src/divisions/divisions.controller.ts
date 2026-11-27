import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { DivisionsService } from './divisions.service.js';

// TODO(nafian): docs/tasks/Pembagian-Tugas-Tim.docx (bagian Nafian Azka) → "Tugas 1"
//   1. Jadikan GET /divisions dan GET /divisions/:id publik (bisa diakses tanpa login)
//      dengan menambahkan decorator @Public() di atas kedua method tersebut.
//      Contoh pemakaian @Public(): src/posts/posts.controller.ts (method findPublished).
//   2. Ganti tipe body inline `{ name: string; description?: string }` di create() dan update()
//      dengan CreateDivisionDto / UpdateDivisionDto dari folder ./dto.
@Controller('divisions')
export class DivisionsController {
  constructor(private divisionsService: DivisionsService) {}

  @Get()
  findAll() {
    return this.divisionsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.divisionsService.findById(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin', 'super_admin')
  create(@Body() body: { name: string; description?: string }) {
    return this.divisionsService.create(body);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('admin', 'super_admin')
  update(@Param('id') id: string, @Body() body: { name?: string; description?: string }) {
    return this.divisionsService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('super_admin')
  remove(@Param('id') id: string) {
    return this.divisionsService.remove(id);
  }
}
