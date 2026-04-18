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
import { ShipmentStatus, UserRole } from '@prisma/client';
import { Request } from 'express';
import { ShipmentsService } from './shipments.service';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto, ShipmentEventDto } from './dto/update-shipment.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('shipments')
@ApiBearerAuth('access-token')
@Controller('shipments')
export class ShipmentsController {
  constructor(private readonly shipmentsService: ShipmentsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.VENDOR_USER)
  @ApiOperation({ summary: 'Create shipment for an order' })
  create(
    @Body() dto: CreateShipmentDto,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.shipmentsService.create(dto, userId, req.ip);
  }

  @Get()
  @ApiOperation({ summary: 'List all shipments' })
  findAll(
    @Query('status') status?: ShipmentStatus,
    @Query('orderId') orderId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.shipmentsService.findAll({ status, orderId, page, limit });
  }

  @Get('track/:trackingNumber')
  @ApiOperation({ summary: 'Find shipment by tracking number' })
  findByTracking(@Param('trackingNumber') trackingNumber: string) {
    return this.shipmentsService.findByTracking(trackingNumber);
  }

  @Get('order/:orderId')
  @ApiOperation({ summary: 'Get shipment for a specific order' })
  findByOrder(@Param('orderId', ParseUUIDPipe) orderId: string) {
    return this.shipmentsService.findByOrder(orderId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get shipment by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.shipmentsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.VENDOR_USER)
  @ApiOperation({ summary: 'Update shipment details' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateShipmentDto,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.shipmentsService.update(id, dto, userId, req.ip);
  }

  @Post(':id/events')
  @Roles(UserRole.ADMIN, UserRole.VENDOR_USER)
  @ApiOperation({ summary: 'Add tracking event to shipment' })
  addEvent(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() event: ShipmentEventDto,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.shipmentsService.addEvent(id, event, userId, req.ip);
  }
}
