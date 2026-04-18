import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

export class CreateClinicDto {
  name: string; npi?: string; taxId?: string; address: string; city: string;
  state: string; zipCode: string; phone: string; fax?: string; email: string;
  website?: string;
}

@Injectable()
export class ClinicsService {
  constructor(private readonly prisma: PrismaService, private readonly auditService: AuditService) {}

  async create(dto: CreateClinicDto, userId: string, ipAddress: string) {
    if (dto.npi) {
      const existing = await this.prisma.clinic.findUnique({ where: { npi: dto.npi } });
      if (existing) throw new ConflictException('Clinic with this NPI already exists');
    }
    const clinic = await this.prisma.clinic.create({ data: dto as any });
    await this.auditService.log({ userId, action: 'CLINIC_CREATED', resourceType: 'Clinic', resourceId: clinic.id, ipAddress });
    return clinic;
  }

  async findAll(query: { page?: number; limit?: number; search?: string; isActive?: boolean }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const { search, isActive } = query;
    const where: any = {};
    if (typeof isActive !== 'undefined') where.isActive = isActive;
    if (search) where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { city: { contains: search, mode: 'insensitive' } },
      { npi: { contains: search, mode: 'insensitive' } },
    ];

    const [data, total] = await Promise.all([
      this.prisma.clinic.findMany({
        where, orderBy: { name: 'asc' }, skip: (page - 1) * limit, take: limit,
        include: { _count: { select: { users: true, patients: true, orders: true } } },
      }),
      this.prisma.clinic.count({ where }),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const clinic = await this.prisma.clinic.findUnique({
      where: { id },
      include: { users: { include: { user: { select: { id: true, firstName: true, lastName: true, email: true, status: true } } } }, _count: { select: { patients: true, orders: true } } },
    });
    if (!clinic) throw new NotFoundException('Clinic not found');
    return clinic;
  }

  async update(id: string, dto: Partial<CreateClinicDto>, userId: string, ipAddress: string) {
    const clinic = await this.prisma.clinic.findUnique({ where: { id } });
    if (!clinic) throw new NotFoundException('Clinic not found');
    const updated = await this.prisma.clinic.update({ where: { id }, data: dto as any });
    await this.auditService.log({ userId, action: 'CLINIC_UPDATED', resourceType: 'Clinic', resourceId: id, ipAddress, oldValues: clinic, newValues: dto });
    return updated;
  }
}
