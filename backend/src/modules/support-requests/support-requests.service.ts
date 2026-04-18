import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { SupportRequestStatus, SupportRequestPriority, UserRole } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateSupportRequestDto } from './dto/create-support-request.dto';
import { UpdateSupportRequestDto } from './dto/update-support-request.dto';

@Injectable()
export class SupportRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(dto: CreateSupportRequestDto, userId: string, ipAddress: string) {
    const request = await this.prisma.supportRequest.create({
      data: {
        userId,
        subject: dto.subject,
        body: dto.body,
        priority: dto.priority ?? SupportRequestPriority.NORMAL,
        category: dto.category,
        metadata: dto.orderId ? { orderId: dto.orderId } : undefined,
        status: SupportRequestStatus.OPEN,
        attachments: [],
      },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
      },
    });

    await this.auditService.log({
      userId,
      action: 'SUPPORT_REQUEST_CREATED',
      resourceType: 'SupportRequest',
      resourceId: request.id,
      ipAddress,
      newValues: { subject: dto.subject, priority: dto.priority },
    });

    return request;
  }

  async findAll(
    query: {
      status?: SupportRequestStatus;
      priority?: SupportRequestPriority;
      assignedToId?: string;
      userId?: string;
      page?: number;
      limit?: number;
    },
    requestingUser: { id: string; role: UserRole },
  ) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const { status, priority, assignedToId } = query;
    const where: any = {};

    // Non-admin users can only see their own requests
    if (requestingUser.role !== UserRole.ADMIN) {
      where.userId = requestingUser.id;
    } else {
      if (query.userId) where.userId = query.userId;
      if (assignedToId) where.assignedToId = assignedToId;
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;

    const [data, total] = await Promise.all([
      this.prisma.supportRequest.findMany({
        where,
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
          assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
        orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.supportRequest.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string, requestingUser: { id: string; role: UserRole }) {
    const request = await this.prisma.supportRequest.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
        assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    if (!request) throw new NotFoundException('Support request not found');

    // Non-admin users can only view their own requests
    if (requestingUser.role !== UserRole.ADMIN && request.userId !== requestingUser.id) {
      throw new ForbiddenException('Access denied');
    }

    return request;
  }

  async update(
    id: string,
    dto: UpdateSupportRequestDto,
    userId: string,
    ipAddress: string,
  ) {
    const request = await this.prisma.supportRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Support request not found');

    const data: any = { ...dto };

    if (dto.status === SupportRequestStatus.RESOLVED && !request.resolvedAt) {
      data.resolvedAt = new Date();
    }

    const updated = await this.prisma.supportRequest.update({
      where: { id },
      data,
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    await this.auditService.log({
      userId,
      action: 'SUPPORT_REQUEST_UPDATED',
      resourceType: 'SupportRequest',
      resourceId: id,
      ipAddress,
      oldValues: { status: request.status, priority: request.priority },
      newValues: { status: dto.status, priority: dto.priority },
    });

    return updated;
  }

  async getStats() {
    const [open, inProgress, resolved, critical] = await Promise.all([
      this.prisma.supportRequest.count({ where: { status: SupportRequestStatus.OPEN } }),
      this.prisma.supportRequest.count({ where: { status: SupportRequestStatus.IN_PROGRESS } }),
      this.prisma.supportRequest.count({ where: { status: SupportRequestStatus.RESOLVED } }),
      this.prisma.supportRequest.count({
        where: { priority: SupportRequestPriority.CRITICAL, status: { not: SupportRequestStatus.CLOSED } },
      }),
    ]);

    return { open, inProgress, resolved, critical };
  }
}
