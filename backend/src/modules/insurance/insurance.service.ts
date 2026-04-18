import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InsuranceStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateInsuranceDto } from './dto/create-insurance.dto';
import { VerifyInsuranceDto } from './dto/verify-insurance.dto';

@Injectable()
export class InsuranceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(dto: CreateInsuranceDto, userId: string, ipAddress: string) {
    const patient = await this.prisma.patient.findUnique({ where: { id: dto.patientId } });
    if (!patient) throw new NotFoundException('Patient not found');

    const record = await this.prisma.insuranceRecord.create({
      data: {
        patientId: dto.patientId,
        orderId: dto.orderId,
        primaryPayerName: dto.primaryPayerName,
        primaryPayerId: dto.primaryPayerId,
        primaryPolicyNumber: dto.primaryPolicyNumber,
        primaryGroupNumber: dto.primaryGroupNumber,
        primaryMemberId: dto.primaryMemberId,
        primaryHolderName: dto.primaryHolderName,
        primaryHolderDOB: dto.primaryHolderDOB ? new Date(dto.primaryHolderDOB) : null,
        primaryEffectiveDate: dto.primaryEffectiveDate ? new Date(dto.primaryEffectiveDate) : null,
        primaryTerminationDate: dto.primaryTerminationDate ? new Date(dto.primaryTerminationDate) : null,
        secondaryPayerName: dto.secondaryPayerName,
        secondaryPolicyNumber: dto.secondaryPolicyNumber,
        secondaryMemberId: dto.secondaryMemberId,
        deductible: dto.deductible,
        deductibleMet: dto.deductibleMet,
        outOfPocketMax: dto.outOfPocketMax,
        outOfPocketMet: dto.outOfPocketMet,
        copay: dto.copay,
        coinsurance: dto.coinsurance,
        priorAuthRequired: dto.priorAuthRequired || false,
        priorAuthNumber: dto.priorAuthNumber,
        status: InsuranceStatus.PENDING,
      },
    });

    await this.auditService.log({
      userId,
      action: 'INSURANCE_RECORD_CREATED',
      resourceType: 'InsuranceRecord',
      resourceId: record.id,
      ipAddress,
    });

    return record;
  }

  async findByPatient(patientId: string) {
    return this.prisma.insuranceRecord.findMany({
      where: { patientId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const record = await this.prisma.insuranceRecord.findUnique({ where: { id } });
    if (!record) throw new NotFoundException('Insurance record not found');
    return record;
  }

  async verify(id: string, dto: VerifyInsuranceDto, userId: string, ipAddress: string) {
    const record = await this.prisma.insuranceRecord.findUnique({ where: { id } });
    if (!record) throw new NotFoundException('Insurance record not found');

    const updated = await this.prisma.insuranceRecord.update({
      where: { id },
      data: {
        status: dto.status,
        verifiedAt: new Date(),
        verifiedById: userId,
        coverageNotes: dto.coverageNotes,
        denialReason: dto.denialReason,
        priorAuthNumber: dto.priorAuthNumber,
        priorAuthStatus: dto.priorAuthStatus,
        priorAuthExpires: dto.priorAuthExpires ? new Date(dto.priorAuthExpires) : null,
        deductible: dto.deductible,
        deductibleMet: dto.deductibleMet,
        copay: dto.copay,
        coinsurance: dto.coinsurance,
      },
    });

    // If linked to an order, update order status
    if (record.orderId) {
      let newOrderStatus;
      if (dto.status === InsuranceStatus.APPROVED) {
        newOrderStatus = 'INSURANCE_APPROVED';
      } else if (dto.status === InsuranceStatus.DENIED) {
        newOrderStatus = 'INSURANCE_DENIED';
      }

      if (newOrderStatus) {
        await this.prisma.order.update({
          where: { id: record.orderId },
          data: { status: newOrderStatus as any },
        });

        await this.prisma.orderStatusHistory.create({
          data: {
            orderId: record.orderId,
            status: newOrderStatus as any,
            changedById: userId,
            notes: `Insurance ${dto.status === InsuranceStatus.APPROVED ? 'approved' : 'denied'}: ${dto.coverageNotes || ''}`,
          },
        });
      }
    }

    await this.auditService.log({
      userId,
      action: 'INSURANCE_VERIFIED',
      resourceType: 'InsuranceRecord',
      resourceId: id,
      ipAddress,
      oldValues: { status: record.status },
      newValues: { status: dto.status },
    });

    return updated;
  }
}
