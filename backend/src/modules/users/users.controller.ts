import { Controller, Get, Put, Patch, Body, Param, Query, Req, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole, UserStatus } from '@prisma/client';
import { Request } from 'express';
import { UsersService } from './users.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('users')
@ApiBearerAuth('access-token')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List all users (Admin only)' })
  findAll(
    @Query('page') page?: number, @Query('limit') limit?: number,
    @Query('role') role?: UserRole, @Query('status') status?: UserStatus,
    @Query('search') search?: string,
  ) {
    return this.usersService.findAll({ page, limit, role, status, search });
  }

  @Get('profile')
  @ApiOperation({ summary: 'Get own profile' })
  getProfile(@CurrentUser('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get user by ID (Admin only)' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Approve/suspend/deactivate user (Admin only)' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: UserStatus,
    @CurrentUser('id') adminId: string,
    @Req() req: Request,
  ) {
    return this.usersService.updateStatus(id, status, adminId, req.ip);
  }

  @Put('profile')
  @ApiOperation({ summary: 'Update own profile' })
  updateProfile(
    @CurrentUser('id') id: string,
    @Body() dto: { firstName?: string; lastName?: string; phone?: string; timezone?: string },
    @Req() req: Request,
  ) {
    return this.usersService.updateProfile(id, dto, req.ip);
  }

  @Patch('password')
  @ApiOperation({ summary: 'Change own password' })
  changePassword(
    @CurrentUser('id') id: string,
    @Body('currentPassword') currentPassword: string,
    @Body('newPassword') newPassword: string,
    @Req() req: Request,
  ) {
    return this.usersService.changePassword(id, currentPassword, newPassword, req.ip);
  }
}
