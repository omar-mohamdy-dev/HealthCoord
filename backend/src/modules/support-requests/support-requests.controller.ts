import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Req,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SupportRequestStatus, SupportRequestPriority, UserRole } from '@prisma/client';
import { Request } from 'express';
import { SupportRequestsService } from './support-requests.service';
import { CreateSupportRequestDto } from './dto/create-support-request.dto';
import { UpdateSupportRequestDto } from './dto/update-support-request.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('support-requests')
@ApiBearerAuth('access-token')
@Controller('support-requests')
export class SupportRequestsController {
  constructor(private readonly supportRequestsService: SupportRequestsService) {}

  @Post()
  @ApiOperation({ summary: 'Submit a support request' })
  create(
    @Body() dto: CreateSupportRequestDto,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.supportRequestsService.create(dto, userId, req.ip);
  }

  @Get()
  @ApiOperation({ summary: 'List support requests' })
  findAll(
    @CurrentUser() user: { id: string; role: UserRole },
    @Query('status') status?: SupportRequestStatus,
    @Query('priority') priority?: SupportRequestPriority,
    @Query('assignedToId') assignedToId?: string,
    @Query('userId') userId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.supportRequestsService.findAll(
      { status, priority, assignedToId, userId, page, limit },
      user,
    );
  }

  @Get('stats')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get support request statistics (admin only)' })
  getStats() {
    return this.supportRequestsService.getStats();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get support request by ID' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    return this.supportRequestsService.findOne(id, user);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update support request (admin only)' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSupportRequestDto,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.supportRequestsService.update(id, dto, userId, req.ip);
  }
}
