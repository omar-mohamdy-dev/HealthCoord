import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

export class CreateVendorDto {
  name: string; npi?: string; taxId?: string; address: string; city: string;
  state: string; zipCode: string; phone: string; email: string; website?: string;
  serviceAreas?: string[]; specialties?: string[];
}

@Injectable()
export class VendorsService {
  constructor(private readonly prisma: PrismaService, private readonly auditService: AuditService) {}

  async create(dto: CreateVendorDto, userId: string, ipAddress: string) {
    const vendor = await this.prisma.vendor.create({ data: dto as any });
    await this.auditService.log({ userId, action: 'VENDOR_CREATED', resourceType: 'Vendor', resourceId: vendor.id, ipAddress });
    return vendor;
  }

  async findAll(query: { page?: number; limit?: number; search?: string; state?: string }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const { search, state } = query;
    const where: any = { isActive: true };
    if (state) where.serviceAreas = { has: state };
    if (search) where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];

    const [data, total] = await Promise.all([
      this.prisma.vendor.findMany({
        where, orderBy: { name: 'asc' }, skip: (page - 1) * limit, take: limit,
        include: { _count: { select: { orders: true, inventory: true } } },
      }),
      this.prisma.vendor.count({ where }),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const vendor = await this.prisma.vendor.findUnique({
      where: { id },
      include: {
        inventory: { where: { isActive: true }, orderBy: { name: 'asc' }, take: 20 },
        _count: { select: { orders: true } },
      },
    });
    if (!vendor) throw new NotFoundException('Vendor not found');
    return vendor;
  }

  async getInventory(vendorId: string, query: { category?: string; search?: string; page?: number; limit?: number }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const { category, search } = query;
    const where: any = { vendorId, isActive: true };
    if (category) where.category = category;
    if (search) where.OR = [{ name: { contains: search, mode: 'insensitive' } }, { hcpcsCode: { contains: search } }];

    const [data, total] = await Promise.all([
      this.prisma.inventoryItem.findMany({ where, orderBy: { name: 'asc' }, skip: (page - 1) * limit, take: limit }),
      this.prisma.inventoryItem.count({ where }),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
}
