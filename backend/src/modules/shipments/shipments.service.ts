import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { ShipmentStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';

@Injectable()
export class ShipmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(dto: CreateShipmentDto, userId: string, ipAddress: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: { shipment: true },
    });

    if (!order) throw new NotFoundException('Order not found');
    if (order.shipment) throw new ConflictException('Shipment already exists for this order');

    const shipment = await this.prisma.shipment.create({
      data: {
        orderId: dto.orderId,
        carrier: dto.carrier,
        trackingNumber: dto.trackingNumber,
        status: dto.status ?? ShipmentStatus.PENDING,
        estimatedDelivery: dto.estimatedDelivery ? new Date(dto.estimatedDelivery) : undefined,
        labelUrl: dto.labelUrl,
        weight: dto.weight,
        dimensions: dto.dimensions,
        events: [],
      },
      include: { order: { select: { orderNumber: true, patientId: true } } },
    });

    await this.auditService.log({
      userId,
      action: 'SHIPMENT_CREATED',
      resourceType: 'Shipment',
      resourceId: shipment.id,
      ipAddress,
      newValues: { orderId: dto.orderId, carrier: dto.carrier, trackingNumber: dto.trackingNumber },
    });

    return shipment;
  }

  async findAll(query: {
    status?: ShipmentStatus;
    orderId?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const { status, orderId } = query;
    const where: any = {};
    if (status) where.status = status;
    if (orderId) where.orderId = orderId;

    const [data, total] = await Promise.all([
      this.prisma.shipment.findMany({
        where,
        include: {
          order: {
            select: {
              orderNumber: true,
              patient: { select: { firstName: true, lastName: true } },
              clinic: { select: { name: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.shipment.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id },
      include: {
        order: {
          include: {
            patient: true,
            clinic: { select: { id: true, name: true } },
            vendor: { select: { id: true, name: true } },
          },
        },
      },
    });
    if (!shipment) throw new NotFoundException('Shipment not found');
    return shipment;
  }

  async findByOrder(orderId: string) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { orderId },
      include: {
        order: { select: { orderNumber: true } },
      },
    });
    if (!shipment) throw new NotFoundException('Shipment not found for this order');
    return shipment;
  }

  async findByTracking(trackingNumber: string) {
    const shipment = await this.prisma.shipment.findFirst({
      where: { trackingNumber },
      include: { order: { select: { orderNumber: true } } },
    });
    if (!shipment) throw new NotFoundException('Shipment not found');
    return shipment;
  }

  async update(id: string, dto: UpdateShipmentDto, userId: string, ipAddress: string) {
    const shipment = await this.prisma.shipment.findUnique({ where: { id } });
    if (!shipment) throw new NotFoundException('Shipment not found');

    const data: any = { ...dto };
    if (dto.estimatedDelivery) data.estimatedDelivery = new Date(dto.estimatedDelivery);
    if (dto.deliveredAt) data.deliveredAt = new Date(dto.deliveredAt);
    if (dto.status === ShipmentStatus.DELIVERED && !dto.deliveredAt) {
      data.deliveredAt = new Date();
    }

    const updated = await this.prisma.shipment.update({
      where: { id },
      data,
      include: { order: { select: { orderNumber: true } } },
    });

    await this.auditService.log({
      userId,
      action: 'SHIPMENT_UPDATED',
      resourceType: 'Shipment',
      resourceId: id,
      ipAddress,
      oldValues: { status: shipment.status, trackingNumber: shipment.trackingNumber },
      newValues: { status: dto.status, trackingNumber: dto.trackingNumber },
    });

    return updated;
  }

  async addEvent(
    id: string,
    event: { status: string; location: string; timestamp: string; description?: string },
    userId: string,
    ipAddress: string,
  ) {
    const shipment = await this.prisma.shipment.findUnique({ where: { id } });
    if (!shipment) throw new NotFoundException('Shipment not found');

    const events = Array.isArray(shipment.events) ? (shipment.events as any[]) : [];
    events.push({ ...event, addedAt: new Date().toISOString() });

    const updated = await this.prisma.shipment.update({
      where: { id },
      data: { events },
    });

    await this.auditService.log({
      userId,
      action: 'SHIPMENT_EVENT_ADDED',
      resourceType: 'Shipment',
      resourceId: id,
      ipAddress,
      newValues: { event },
    });

    return updated;
  }
}
