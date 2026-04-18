import {
  Controller, Get, Post, Patch, Body, Param, Req, ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

import { InsuranceService } from './insurance.service';
import { CreateInsuranceDto } from './dto/create-insurance.dto';
import { VerifyInsuranceDto } from './dto/verify-insurance.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('insurance')
@ApiBearerAuth('access-token')
@Controller('insurance')
export class InsuranceController {
  constructor(private readonly insuranceService: InsuranceService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.CLINIC_USER)
  @ApiOperation({ summary: 'Create insurance record for a patient' })
  create(@Body() dto: CreateInsuranceDto, @CurrentUser('id') userId: string, @Req() req: Request) {
    return this.insuranceService.create(dto, userId, req.ip);
  }

  @Get('patient/:patientId')
  @ApiOperation({ summary: 'Get insurance records for a patient' })
  findByPatient(@Param('patientId', ParseUUIDPipe) patientId: string) {
    return this.insuranceService.findByPatient(patientId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get insurance record by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.insuranceService.findOne(id);
  }

  @Patch(':id/verify')
  @Roles(UserRole.ADMIN, UserRole.CLINIC_USER)
  @ApiOperation({ summary: 'Verify / update insurance status' })
  verify(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: VerifyInsuranceDto,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.insuranceService.verify(id, dto, userId, req.ip);
  }
}
