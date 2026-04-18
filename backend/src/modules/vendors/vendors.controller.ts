import { Controller, Get, Post, Body, Param, Query, Req, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Request } from 'express';
import { VendorsService, CreateVendorDto } from './vendors.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('vendors')
@ApiBearerAuth('access-token')
@Controller('vendors')
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateVendorDto, @CurrentUser('id') userId: string, @Req() req: Request) {
    return this.vendorsService.create(dto, userId, req.ip);
  }

  @Get()
  findAll(
    @Query('page') page?: number, @Query('limit') limit?: number,
    @Query('search') search?: string, @Query('state') state?: string,
  ) {
    return this.vendorsService.findAll({ page, limit, search, state });
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.vendorsService.findOne(id);
  }

  @Get(':id/inventory')
  @ApiOperation({ summary: 'Get vendor inventory' })
  getInventory(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('page') page?: number,
  ) {
    return this.vendorsService.getInventory(id, { category, search, page });
  }
}
