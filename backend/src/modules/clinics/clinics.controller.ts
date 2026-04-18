import { Controller, Get, Post, Put, Body, Param, Query, Req, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Request } from 'express';
import { ClinicsService, CreateClinicDto } from './clinics.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('clinics')
@ApiBearerAuth('access-token')
@Controller('clinics')
export class ClinicsController {
  constructor(private readonly clinicsService: ClinicsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateClinicDto, @CurrentUser('id') userId: string, @Req() req: Request) {
    return this.clinicsService.create(dto, userId, req.ip);
  }

  @Get()
  findAll(
    @Query('page') page?: number, @Query('limit') limit?: number,
    @Query('search') search?: string, @Query('isActive') isActive?: boolean,
  ) {
    return this.clinicsService.findAll({ page, limit, search, isActive });
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.clinicsService.findOne(id);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateClinicDto>,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.clinicsService.update(id, dto, userId, req.ip);
  }
}
