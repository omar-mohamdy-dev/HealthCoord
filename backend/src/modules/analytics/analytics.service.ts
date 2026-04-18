import { Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardStats(user: any) {
    if (user.role === UserRole.ADMIN) {
      return this.getAdminStats();
    } else if (user.role === UserRole.CLINIC_USER) {
      const clinicUser = await this.prisma.clinicUser.findUnique({ where: { userId: user.id } });
      return this.getClinicStats(clinicUser?.clinicId);
    } else if (user.role === UserRole.VENDOR_USER) {
      const vendorUser = await this.prisma.vendorUser.findUnique({ where: { userId: user.id } });
      return this.getVendorStats(vendorUser?.vendorId);
    } else {
      const patient = await this.prisma.patient.findUnique({ where: { userId: user.id } });
      return this.getPatientStats(patient?.id);
    }
  }

  private async getAdminStats() {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalOrders,
      activeOrders,
      ordersLast30Days,
      pendingApprovals,
      totalClinics,
      totalVendors,
      totalPatients,
      totalRevenue,
      ordersByStatus,
      ordersPerDay,
      topVendors,
    ] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.order.count({
        where: {
          status: { notIn: ['DELIVERED', 'CANCELLED'] },
        },
      }),
      this.prisma.order.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      this.prisma.user.count({ where: { status: 'PENDING_APPROVAL' } }),
      this.prisma.clinic.count({ where: { isActive: true } }),
      this.prisma.vendor.count({ where: { isActive: true } }),
      this.prisma.patient.count({ where: { isActive: true } }),
      this.prisma.invoice.aggregate({
        _sum: { totalAmount: true },
        where: { status: 'PAID' },
      }),
      this.prisma.order.groupBy({
        by: ['status'],
        _count: true,
      }),
      this.prisma.$queryRaw<any[]>`
        SELECT DATE(created_at) as date, COUNT(*) as count
        FROM orders
        WHERE created_at >= ${thirtyDaysAgo}
        GROUP BY DATE(created_at)
        ORDER BY date ASC
      `,
      this.prisma.vendor.findMany({
        take: 5,
        orderBy: { totalOrders: 'desc' },
        select: { id: true, name: true, totalOrders: true, averageRating: true },
      }),
    ]);

    // Convert BigInt counts from raw SQL to numbers
    const ordersPerDayMapped = ordersPerDay.map((row: any) => ({
      date: row.date instanceof Date ? row.date.toISOString().split('T')[0] : String(row.date),
      count: Number(row.count),
    }));

    return {
      overview: {
        totalOrders,
        activeOrders,
        ordersLast30Days,
        pendingApprovals,
        totalClinics,
        totalVendors,
        totalPatients,
        totalRevenue: Number(totalRevenue._sum.totalAmount) || 0,
      },
      ordersByStatus,
      ordersPerDay: ordersPerDayMapped,
      topVendors,
    };
  }

  private async getClinicStats(clinicId?: string) {
    if (!clinicId) return {};

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [totalOrders, activeOrders, completedOrders, pendingInsurance, recentOrders] =
      await Promise.all([
        this.prisma.order.count({ where: { clinicId } }),
        this.prisma.order.count({
          where: { clinicId, status: { notIn: ['DELIVERED', 'CANCELLED'] } },
        }),
        this.prisma.order.count({ where: { clinicId, status: 'DELIVERED' } }),
        this.prisma.order.count({ where: { clinicId, status: 'PENDING_INSURANCE' } }),
        this.prisma.order.findMany({
          where: { clinicId, createdAt: { gte: thirtyDaysAgo } },
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            patient: { select: { firstName: true, lastName: true } },
          },
        }),
      ]);

    return {
      overview: { totalOrders, activeOrders, completedOrders, pendingInsurance },
      recentOrders,
    };
  }

  private async getVendorStats(vendorId?: string) {
    if (!vendorId) return {};

    const [totalOrders, pendingOrders, processingOrders, deliveredOrders, recentOrders] =
      await Promise.all([
        this.prisma.order.count({ where: { vendorId } }),
        this.prisma.order.count({ where: { vendorId, status: 'ASSIGNED_TO_VENDOR' } }),
        this.prisma.order.count({ where: { vendorId, status: 'PROCESSING' } }),
        this.prisma.order.count({ where: { vendorId, status: 'DELIVERED' } }),
        this.prisma.order.findMany({
          where: { vendorId },
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            patient: { select: { firstName: true, lastName: true } },
            clinic: { select: { name: true } },
          },
        }),
      ]);

    return {
      overview: { totalOrders, pendingOrders, processingOrders, deliveredOrders },
      recentOrders,
    };
  }

  private async getPatientStats(patientId?: string) {
    if (!patientId) return {};

    const orders = await this.prisma.order.findMany({
      where: { patientId },
      orderBy: { createdAt: 'desc' },
      include: {
        vendor: { select: { name: true } },
        statusHistory: { orderBy: { createdAt: 'asc' }, take: 1 },
      },
    });

    return {
      overview: {
        totalOrders: orders.length,
        activeOrders: orders.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.status)).length,
        deliveredOrders: orders.filter((o) => o.status === 'DELIVERED').length,
      },
      orders,
    };
  }

  async getOrderTrends(days = 30, clinicId?: string, vendorId?: string) {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const rows = await this.prisma.$queryRaw<any[]>`
      SELECT
        DATE(created_at) as date,
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'DELIVERED') as delivered,
        COUNT(*) FILTER (WHERE status = 'CANCELLED') as cancelled
      FROM orders
      WHERE created_at >= ${startDate}
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `;

    return rows.map((row) => ({
      date: row.date instanceof Date ? row.date.toISOString().split('T')[0] : String(row.date),
      total: Number(row.total),
      delivered: Number(row.delivered),
      cancelled: Number(row.cancelled),
    }));
  }
}
