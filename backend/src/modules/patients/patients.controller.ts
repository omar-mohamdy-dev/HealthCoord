import {
  Controller, Get, Post, Put, Body, Param,
  Query, Req, ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('patients')
@ApiBearerAuth('access-token')
@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.CLINIC_USER)
  @ApiOperation({ summary: 'Register a new patient' })
  create(
    @Body() dto: CreatePatientDto,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.patientsService.create(dto, userId, req.ip);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.CLINIC_USER)
  @ApiOperation({ summary: 'List patients (clinic-scoped)' })
  findAll(
    @CurrentUser() user: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('clinicId') clinicId?: string,
  ) {
    return this.patientsService.findAll(user, { page, limit, search, clinicId });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get patient by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: any) {
    return this.patientsService.findOne(id, user);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN, UserRole.CLINIC_USER)
  @ApiOperation({ summary: 'Update patient record' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePatientDto,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.patientsService.update(id, dto, userId, req.ip);
  }
}
