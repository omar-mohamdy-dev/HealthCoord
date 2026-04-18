import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Body,
  Param,
  Query,
  Req,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { QueryOrdersDto } from './dto/query-orders.dto';
import { AssignVendorDto } from './dto/assign-vendor.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('orders')
@ApiBearerAuth('access-token')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.CLINIC_USER)
  @ApiOperation({ summary: 'Create a new DME order' })
  create(
    @Body() dto: CreateOrderDto,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.ordersService.create(dto, userId, req.ip);
  }

  @Get()
  @ApiOperation({ summary: 'List orders (filtered by role)' })
  findAll(@Query() query: QueryOrdersDto, @CurrentUser() user: any) {
    return this.ordersService.findAll(query, user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order details by ID' })
  @ApiParam({ name: 'id', type: 'string' })
  findOne(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: any) {
    return this.ordersService.findOne(id, user);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN, UserRole.CLINIC_USER)
  @ApiOperation({ summary: 'Update order details (draft/submitted only)' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderDto,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.ordersService.update(id, dto, userId, req.ip);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update order status (with transition validation)' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
    @CurrentUser() user: any,
    @Req() req: Request,
  ) {
    return this.ordersService.updateStatus(id, dto, user, req.ip);
  }

  @Post(':id/assign-vendor')
  @Roles(UserRole.ADMIN, UserRole.CLINIC_USER)
  @ApiOperation({ summary: 'Assign a vendor to an order' })
  assignVendor(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignVendorDto,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.ordersService.assignVendor(id, dto.vendorId, userId, req.ip);
  }
}
