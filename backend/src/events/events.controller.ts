import { Controller, Get, Param, Query } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator.js';
import type { EventStatus } from '../common/utils/event-status.util.js';
import { EventsService } from './events.service.js';

@Controller('events')
@Public()
export class EventsController {
  constructor(private eventsService: EventsService) {}

  // TODO(kiya): tambahkan pagination (?page=&limit=) — docs/tasks/Pembagian-Tugas-Tim.docx (bagian Kiya) → "Tugas 2".
  //   Hati-hati: filter `status` (upcoming/current/past) dihitung SETELAH data diambil dari database
  //   (lihat events.service.ts), jadi pagination di sini harus memotong array hasil filter
  //   dengan .slice(), bukan pakai skip/take Prisma.
  //   Pakai ListEventsQueryDto (extends PaginationQueryDto + field `status`) sebagai `@Query() query`.
  @Get()
  findAll(@Query('status') status?: EventStatus) {
    return this.eventsService.findAll(status);
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.eventsService.findBySlug(slug);
  }
}
