import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';

@Injectable()
export class PatientsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(dto: CreatePatientDto, userId: string, ipAddress: string) {
    // Verify MRN uniqueness if provided
    if (dto.mrn) {
      const existing = await this.prisma.patient.findUnique({ where: { mrn: dto.mrn } });
      if (existing) throw new BadRequestException('A patient with this MRN already exists');
    }

    const patient = await this.prisma.patient.create({
      data: {
        clinicId: dto.clinicId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        dateOfBirth: new Date(dto.dateOfBirth),
        gender: dto.gender,
        phone: dto.phone,
        email: dto.email,
        address: dto.address,
        city: dto.city,
        state: dto.state,
        zipCode: dto.zipCode,
        mrn: dto.mrn,
        notes: dto.notes,
        emergencyContact: dto.emergencyContact as any,
      },
    });

    await this.auditService.log({
      userId,
      action: 'PATIENT_CREATED',
      resourceType: 'Patient',
      resourceId: patient.id,
      ipAddress,
      newValues: { firstName: dto.firstName, lastName: dto.lastName, mrn: dto.mrn },
    });

    return patient;
  }

  async findAll(user: any, query: {
    page?: number;
    limit?: number;
    search?: string;
    clinicId?: string;
    isActive?: boolean;
  }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const { search, clinicId, isActive } = query;

    const where: any = {};

    if (user.role === UserRole.CLINIC_USER) {
      const clinicUser = await this.prisma.clinicUser.findUnique({
        where: { userId: user.id },
      });
      if (!clinicUser) throw new ForbiddenException('No clinic association');
      where.clinicId = clinicUser.clinicId;
    } else if (clinicId && user.role === UserRole.ADMIN) {
      where.clinicId = clinicId;
    }

    if (typeof isActive !== 'undefined') where.isActive = isActive;
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { mrn: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.patient.findMany({
        where,
        include: {
          clinic: { select: { id: true, name: true } },
          _count: { select: { orders: true, insuranceRecords: true } },
        },
        orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.patient.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string, user: any) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: {
        clinic: { select: { id: true, name: true } },
        orders: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true, orderNumber: true, status: true,
            equipmentType: true, createdAt: true,
          },
        },
        insuranceRecords: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
        appointments: {
          orderBy: { scheduledAt: 'asc' },
          where: { scheduledAt: { gte: new Date() } },
          take: 5,
        },
      },
    });

    if (!patient) throw new NotFoundException('Patient not found');
    this.enforcePatientAccess(patient, user);
    return patient;
  }

  async update(id: string, dto: UpdatePatientDto, userId: string, ipAddress: string) {
    const patient = await this.prisma.patient.findUnique({ where: { id } });
    if (!patient) throw new NotFoundException('Patient not found');

    const updated = await this.prisma.patient.update({
      where: { id },
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        email: dto.email,
        address: dto.address,
        city: dto.city,
        state: dto.state,
        zipCode: dto.zipCode,
        notes: dto.notes,
        emergencyContact: dto.emergencyContact as any,
        isActive: dto.isActive,
      },
    });

    await this.auditService.log({
      userId,
      action: 'PATIENT_UPDATED',
      resourceType: 'Patient',
      resourceId: id,
      ipAddress,
      oldValues: { firstName: patient.firstName, lastName: patient.lastName },
      newValues: dto,
    });

    return updated;
  }

  private enforcePatientAccess(patient: any, user: any) {
    if (user.role === UserRole.ADMIN) return;
    if (user.role === UserRole.PATIENT && patient.userId !== user.id) {
      throw new ForbiddenException('Access denied');
    }
  }
}
