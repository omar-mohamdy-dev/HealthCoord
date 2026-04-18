import { Injectable, Logger } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, data: {
    type: string;
    title: string;
    body: string;
    actionUrl?: string;
    metadata?: any;
  }) {
    return this.prisma.notification.create({
      data: {
        userId,
        type: data.type as any,
        title: data.title,
        body: data.body,
        actionUrl: data.actionUrl,
        metadata: data.metadata,
      },
    });
  }

  async notifyOrderStatusChange(order: any, fromStatus: OrderStatus, toStatus: OrderStatus) {
    const statusLabels: Record<string, string> = {
      SUBMITTED: 'Submitted',
      VENDOR_ACCEPTED: 'Accepted by Vendor',
      PROCESSING: 'Being Processed',
      SHIPPED: 'Shipped',
      DELIVERED: 'Delivered',
      CANCELLED: 'Cancelled',
      INSURANCE_APPROVED: 'Insurance Approved',
      INSURANCE_DENIED: 'Insurance Denied',
    };

    const title = `Order ${order.orderNumber} — ${statusLabels[toStatus] || toStatus}`;
    const body = `Your order status has been updated to: ${statusLabels[toStatus] || toStatus}`;

    try {
      // Notify clinic
      const clinicUsers = await this.prisma.clinicUser.findMany({
        where: { clinicId: order.clinicId },
        select: { userId: true },
      });

      for (const { userId } of clinicUsers) {
        await this.create(userId, {
          type: 'ORDER_STATUS_CHANGE',
          title,
          body,
          actionUrl: `/orders/${order.id}`,
          metadata: { orderId: order.id, fromStatus, toStatus },
        });
      }

      // Notify patient if they have a user account
      if (order.patient?.userId) {
        await this.create(order.patient.userId, {
          type: 'ORDER_STATUS_CHANGE',
          title,
          body,
          actionUrl: `/orders/${order.id}`,
          metadata: { orderId: order.id, fromStatus, toStatus },
        });
      }

      // Notify vendor if assigned
      if (order.vendorId) {
        const vendorUsers = await this.prisma.vendorUser.findMany({
          where: { vendorId: order.vendorId },
          select: { userId: true },
        });
        for (const { userId } of vendorUsers) {
          await this.create(userId, {
            type: 'ORDER_STATUS_CHANGE',
            title,
            body,
            actionUrl: `/orders/${order.id}`,
            metadata: { orderId: order.id, fromStatus, toStatus },
          });
        }
      }
    } catch (error) {
      this.logger.error('Failed to send order status notifications', error);
    }
  }

  async findAll(userId: string, page: any = 1, limit: any = 20, unreadOnly: any = false) {
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 20;
    const where: any = { userId };
    if (unreadOnly === true || unreadOnly === 'true') where.isRead = false;

    const [data, total, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    return {
      data,
      meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum), unreadCount },
    };
  }

  async markAsRead(id: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }
}
