import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { UserStatus, UserRole } from '@prisma/client';
import * as argon2 from 'argon2';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService, private readonly auditService: AuditService) {}

  async findAll(query: { page?: number; limit?: number; role?: UserRole; status?: UserStatus; search?: string }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const { role, status, search } = query;
    const where: any = {};
    if (role) where.role = role;
    if (status) where.status = status;
    if (search) where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: { id: true, email: true, firstName: true, lastName: true, role: true, status: true, phone: true, lastLoginAt: true, createdAt: true, emailVerified: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true, email: true, firstName: true, lastName: true, role: true, status: true,
        phone: true, lastLoginAt: true, createdAt: true, emailVerified: true, avatarUrl: true,
        clinicUser: { include: { clinic: { select: { id: true, name: true } } } },
        vendorUser: { include: { vendor: { select: { id: true, name: true } } } },
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateStatus(id: string, status: UserStatus, adminId: string, ipAddress: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    if (user.role === UserRole.ADMIN && id !== adminId) {
      throw new ForbiddenException('Cannot change admin status');
    }

    const updated = await this.prisma.user.update({ where: { id }, data: { status } });

    await this.auditService.log({
      userId: adminId,
      action: `USER_STATUS_${status}`,
      resourceType: 'User',
      resourceId: id,
      ipAddress,
      oldValues: { status: user.status },
      newValues: { status },
    });

    return updated;
  }

  async updateProfile(id: string, dto: { firstName?: string; lastName?: string; phone?: string; timezone?: string }, ipAddress: string) {
    const updated = await this.prisma.user.update({
      where: { id },
      data: dto,
      select: { id: true, email: true, firstName: true, lastName: true, phone: true, timezone: true, avatarUrl: true },
    });

    await this.auditService.log({ userId: id, action: 'PROFILE_UPDATED', resourceType: 'User', resourceId: id, ipAddress });
    return updated;
  }

  async changePassword(id: string, currentPassword: string, newPassword: string, ipAddress: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    const valid = await argon2.verify(user.passwordHash, currentPassword);
    if (!valid) throw new ForbiddenException('Current password is incorrect');

    const passwordHash = await argon2.hash(newPassword);
    await this.prisma.user.update({ where: { id }, data: { passwordHash, refreshTokenHash: null } });

    await this.auditService.log({ userId: id, action: 'PASSWORD_CHANGED', resourceType: 'User', resourceId: id, ipAddress, severity: 'WARN' });
    return { message: 'Password changed successfully. Please log in again.' };
  }
}
