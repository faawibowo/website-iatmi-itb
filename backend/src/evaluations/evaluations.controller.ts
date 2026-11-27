import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { AuthUser } from '../common/types/auth-user.type.js';
import { CreateEvaluationDto } from './dto/create-evaluation.dto.js';
import { UpdateEvaluationDto } from './dto/update-evaluation.dto.js';
import { EvaluationsService } from './evaluations.service.js';

@Controller('evaluations')
@UseGuards(RolesGuard)
export class EvaluationsController {
  constructor(private evaluationsService: EvaluationsService) {}

  @Get()
  findAll(@CurrentUser() user: AuthUser, @Query('memberId') memberId?: string) {
    return this.evaluationsService.findAll(user, memberId);
  }

  @Post()
  @Roles('hr', 'super_admin')
  create(@Body() dto: CreateEvaluationDto, @CurrentUser() user: AuthUser) {
    return this.evaluationsService.create(dto, user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.evaluationsService.findById(id, user);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateEvaluationDto, @CurrentUser() user: AuthUser) {
    return this.evaluationsService.update(id, dto, user);
  }
}
