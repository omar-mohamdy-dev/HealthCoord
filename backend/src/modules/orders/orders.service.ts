import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { OrderStatus, UserRole } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { QueryOrdersDto } from './dto/query-orders.dto';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  // Allowed status transitions per role
  private readonly statusTransitions: Record<OrderStatus, OrderStatus[]> = {
    [OrderStatus.DRAFT]: [OrderStatus.SUBMITTED, OrderStatus.CANCELLED],
    [OrderStatus.SUBMITTED]: [OrderStatus.PENDING_INSURANCE, OrderStatus.CANCELLED, OrderStatus.ON_HOLD],
    [OrderStatus.PENDING_INSURANCE]: [OrderStatus.INSURANCE_APPROVED, OrderStatus.INSURANCE_DENIED, OrderStatus.ON_HOLD],
    [OrderStatus.INSURANCE_APPROVED]: [OrderStatus.ASSIGNED_TO_VENDOR, OrderStatus.CANCELLED],
    [OrderStatus.INSURANCE_DENIED]: [OrderStatus.PENDING_INSURANCE, OrderStatus.CANCELLED],
    [OrderStatus.ASSIGNED_TO_VENDOR]: [OrderStatus.VENDOR_ACCEPTED, OrderStatus.VENDOR_REJECTED],
    [OrderStatus.VENDOR_ACCEPTED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
    [OrderStatus.VENDOR_REJECTED]: [OrderStatus.ASSIGNED_TO_VENDOR, OrderStatus.CANCELLED],
    [OrderStatus.PROCESSING]: [OrderStatus.SHIPPED, OrderStatus.ON_HOLD],
    [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED, OrderStatus.ON_HOLD],
    [OrderStatus.DELIVERED]: [],
    [OrderStatus.CANCELLED]: [],
    [OrderStatus.ON_HOLD]: [OrderStatus.SUBMITTED, OrderStatus.PROCESSING, OrderStatus.CANCELLED],
  };

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly notificationsService: NotificationsService,
  ) {}

  private generateOrderNumber(): string {
    const year = new Date().getFullYear();
    const rand = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
    return `ORD-${year}-${rand}`;
  }

  async create(dto: CreateOrderDto, userId: string, ipAddress: string) {
    // Verify patient belongs to clinic
    const patient = await this.prisma.patient.findFirst({
      where: { id: dto.patientId, clinicId: dto.clinicId },
    });

    if (!patient) {
      throw new BadRequestException('Patient not found in this clinic');
    }

    // Generate unique order number
    let orderNumber: string;
    let attempts = 0;
    do {
      orderNumber = this.generateOrderNumber();
      const existing = await this.prisma.order.findUnique({ where: { orderNumber } });
      if (!existing) break;
      attempts++;
    } while (attempts < 5);

    const order = await this.prisma.order.create({
      data: {
        orderNumber,
        status: OrderStatus.DRAFT,
        clinicId: dto.clinicId,
        patientId: dto.patientId,
        createdByUserId: userId,
        equipmentType: dto.equipmentType,
        equipmentDescription: dto.equipmentDescription,
        hcpcsCodes: dto.hcpcsCodes || [],
        diagnosisCodes: dto.diagnosisCodes || [],
        quantity: dto.quantity || 1,
        isRental: dto.isRental || false,
        rentalDurationDays: dto.rentalDurationDays,
        urgency: dto.urgency || 'ROUTINE',
        prescribingPhysician: dto.prescribingPhysician,
        prescribingNPI: dto.prescribingNPI,
        clinicalNotes: dto.clinicalNotes,
        deliveryAddress: dto.deliveryAddress,
        deliveryCity: dto.deliveryCity,
        deliveryState: dto.deliveryState,
        deliveryZip: dto.deliveryZip,
        deliveryNotes: dto.deliveryNotes,
        scheduledDelivery: dto.scheduledDelivery ? new Date(dto.scheduledDelivery) : null,
        estimatedCost: dto.estimatedCost,
      },
      include: {
        patient: { select: { id: true, firstName: true, lastName: true, mrn: true } },
        clinic: { select: { id: true, name: true } },
      },
    });

    // Create initial status history
    await this.prisma.orderStatusHistory.create({
      data: {
        orderId: order.id,
        status: OrderStatus.DRAFT,
        changedById: userId,
        notes: 'Order created',
      },
    });

    await this.auditService.log({
      userId,
      action: 'ORDER_CREATED',
      resourceType: 'Order',
      resourceId: order.id,
      ipAddress,
      newValues: { orderNumber: order.orderNumber, patientId: dto.patientId },
    });

    return order;
  }

  async findAll(query: QueryOrdersDto, user: any) {
    const {
      page = 1,
      limit = 20,
      status,
      clinicId,
      vendorId,
      patientId,
      urgency,
      search,
      startDate,
      endDate,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const where: any = {};

    // Role-based data filtering
    if (user.role === UserRole.CLINIC_USER) {
      const clinicUser = await this.prisma.clinicUser.findUnique({
        where: { userId: user.id },
      });
      if (!clinicUser) throw new ForbiddenException('No clinic association found');
      where.clinicId = clinicUser.clinicId;
    } else if (user.role === UserRole.VENDOR_USER) {
      const vendorUser = await this.prisma.vendorUser.findUnique({
        where: { userId: user.id },
      });
      if (!vendorUser) throw new ForbiddenException('No vendor association found');
      where.vendorId = vendorUser.vendorId;
    } else if (user.role === UserRole.PATIENT) {
      const patient = await this.prisma.patient.findUnique({
        where: { userId: user.id },
      });
      if (!patient) throw new ForbiddenException('No patient profile found');
      where.patientId = patient.id;
    }

    // Filters
    if (status) where.status = status;
    if (clinicId && user.role === UserRole.ADMIN) where.clinicId = clinicId;
    if (vendorId && user.role === UserRole.ADMIN) where.vendorId = vendorId;
    if (patientId) where.patientId = patientId;
    if (urgency) where.urgency = urgency;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { equipmentDescription: { contains: search, mode: 'insensitive' } },
        { patient: { firstName: { contains: search, mode: 'insensitive' } } },
        { patient: { lastName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          patient: { select: { id: true, firstName: true, lastName: true, mrn: true } },
          clinic: { select: { id: true, name: true } },
          vendor: { select: { id: true, name: true } },
          _count: { select: { documents: true, messages: true } },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: Number(limit),
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data,
      meta: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string, user: any) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        patient: true,
        clinic: { select: { id: true, name: true, phone: true, email: true } },
        vendor: { select: { id: true, name: true, phone: true, email: true } },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
        },
        insuranceRecords: true,
        documents: {
          select: {
            id: true, fileName: true, originalName: true, documentType: true,
            fileSize: true, createdAt: true, uploadedBy: { select: { firstName: true, lastName: true } },
          },
        },
        invoice: true,
      },
    });

    if (!order) throw new NotFoundException(`Order ${id} not found`);

    // Access control
    this.enforceOrderAccess(order, user);

    return order;
  }

  async update(id: string, dto: UpdateOrderDto, userId: string, ipAddress: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');

    if (order.status !== OrderStatus.DRAFT && order.status !== OrderStatus.SUBMITTED) {
      throw new BadRequestException('Order can only be edited when in DRAFT or SUBMITTED status');
    }

    const updated = await this.prisma.order.update({
      where: { id },
      data: {
        equipmentDescription: dto.equipmentDescription,
        hcpcsCodes: dto.hcpcsCodes,
        diagnosisCodes: dto.diagnosisCodes,
        quantity: dto.quantity,
        isRental: dto.isRental,
        rentalDurationDays: dto.rentalDurationDays,
        urgency: dto.urgency,
        prescribingPhysician: dto.prescribingPhysician,
        prescribingNPI: dto.prescribingNPI,
        clinicalNotes: dto.clinicalNotes,
        deliveryAddress: dto.deliveryAddress,
        deliveryCity: dto.deliveryCity,
        deliveryState: dto.deliveryState,
        deliveryZip: dto.deliveryZip,
        deliveryNotes: dto.deliveryNotes,
        scheduledDelivery: dto.scheduledDelivery ? new Date(dto.scheduledDelivery) : undefined,
        estimatedCost: dto.estimatedCost,
        vendorId: dto.vendorId,
      },
    });

    await this.auditService.log({
      userId,
      action: 'ORDER_UPDATED',
      resourceType: 'Order',
      resourceId: id,
      ipAddress,
      oldValues: order,
      newValues: dto,
    });

    return updated;
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto, user: any, ipAddress: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { patient: { select: { userId: true } }, clinic: { select: { users: { select: { userId: true } } } } },
    });

    if (!order) throw new NotFoundException('Order not found');

    // Validate transition
    const allowedTransitions = this.statusTransitions[order.status];
    if (!allowedTransitions.includes(dto.status)) {
      throw new BadRequestException(
        `Cannot transition from ${order.status} to ${dto.status}. Allowed: ${allowedTransitions.join(', ')}`,
      );
    }

    const additionalData: any = {};
    if (dto.status === OrderStatus.DELIVERED) {
      additionalData.deliveredAt = new Date();
    }
    if (dto.trackingNumber) {
      additionalData.trackingNumber = dto.trackingNumber;
      additionalData.carrierName = dto.carrierName;
    }

    const updated = await this.prisma.order.update({
      where: { id },
      data: {
        status: dto.status,
        ...additionalData,
      },
    });

    // Record status history
    await this.prisma.orderStatusHistory.create({
      data: {
        orderId: id,
        status: dto.status,
        changedById: user.id,
        notes: dto.notes,
        metadata: dto.metadata,
      },
    });

    await this.auditService.log({
      userId: user.id,
      action: 'ORDER_STATUS_CHANGED',
      resourceType: 'Order',
      resourceId: id,
      ipAddress,
      oldValues: { status: order.status },
      newValues: { status: dto.status, notes: dto.notes },
    });

    // Send notifications
    await this.notificationsService.notifyOrderStatusChange(
      updated,
      order.status,
      dto.status,
    );

    return updated;
  }

  async assignVendor(orderId: string, vendorId: string, userId: string, ipAddress: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');

    if (order.status !== OrderStatus.INSURANCE_APPROVED && order.status !== OrderStatus.SUBMITTED) {
      throw new BadRequestException('Order must be insurance approved before vendor assignment');
    }

    const vendor = await this.prisma.vendor.findUnique({ where: { id: vendorId } });
    if (!vendor || !vendor.isActive) {
      throw new BadRequestException('Vendor not found or inactive');
    }

    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: { vendorId, status: OrderStatus.ASSIGNED_TO_VENDOR },
    });

    await this.prisma.orderStatusHistory.create({
      data: {
        orderId,
        status: OrderStatus.ASSIGNED_TO_VENDOR,
        changedById: userId,
        notes: `Assigned to vendor: ${vendor.name}`,
      },
    });

    await this.auditService.log({
      userId,
      action: 'ORDER_VENDOR_ASSIGNED',
      resourceType: 'Order',
      resourceId: orderId,
      ipAddress,
      newValues: { vendorId, vendorName: vendor.name },
    });

    return updated;
  }

  private enforceOrderAccess(order: any, user: any) {
    if (user.role === UserRole.ADMIN) return;

    if (user.role === UserRole.PATIENT) {
      const patientUserId = order.patient?.userId;
      if (patientUserId !== user.id) {
        throw new ForbiddenException('Access denied to this order');
      }
    }
  }
}
