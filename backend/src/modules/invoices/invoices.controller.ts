import { Controller, Get, Post, Patch, Body, Param, Query, Req, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InvoiceStatus, UserRole } from '@prisma/client';
import { Request } from 'express';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('invoices')
@ApiBearerAuth('access-token')
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.VENDOR_USER)
  @ApiOperation({ summary: 'Create invoice for an order' })
  create(@Body() dto: CreateInvoiceDto, @CurrentUser('id') userId: string, @Req() req: Request) {
    return this.invoicesService.create(dto, userId, req.ip);
  }

  @Get()
  @ApiOperation({ summary: 'List invoices' })
  findAll(
    @Query('vendorId') vendorId?: string,
    @Query('status') status?: InvoiceStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.invoicesService.findAll({ vendorId, status, page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get invoice by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.invoicesService.findOne(id);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.VENDOR_USER)
  @ApiOperation({ summary: 'Update invoice status' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: InvoiceStatus,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.invoicesService.updateStatus(id, status, userId, req.ip);
  }
}
