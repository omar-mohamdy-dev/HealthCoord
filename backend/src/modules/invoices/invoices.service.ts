import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InvoiceStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';

@Injectable()
export class InvoicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  private generateInvoiceNumber(): string {
    const year = new Date().getFullYear();
    const rand = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
    return `INV-${year}-${rand}`;
  }

  async create(dto: CreateInvoiceDto, userId: string, ipAddress: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: { invoice: true, vendor: true },
    });

    if (!order) throw new NotFoundException('Order not found');
    if (order.invoice) throw new BadRequestException('Invoice already exists for this order');

    const subtotal = dto.lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const taxAmount = subtotal * (dto.taxRate || 0) / 100;
    const totalAmount = subtotal + taxAmount - (dto.discountAmount || 0);
    const balanceDue = totalAmount - (dto.insurancePaid || 0) - (dto.patientPaid || 0);

    const invoiceNumber = this.generateInvoiceNumber();

    const invoice = await this.prisma.invoice.create({
      data: {
        invoiceNumber,
        orderId: dto.orderId,
        vendorId: order.vendorId!,
        status: InvoiceStatus.DRAFT,
        subtotal,
        taxRate: dto.taxRate || 0,
        taxAmount,
        discountAmount: dto.discountAmount || 0,
        totalAmount,
        insurancePaid: dto.insurancePaid || 0,
        patientPaid: dto.patientPaid || 0,
        balanceDue,
        lineItems: dto.lineItems as any,
        notes: dto.notes,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    await this.auditService.log({
      userId,
      action: 'INVOICE_CREATED',
      resourceType: 'Invoice',
      resourceId: invoice.id,
      ipAddress,
      newValues: { invoiceNumber, totalAmount, orderId: dto.orderId },
    });

    return invoice;
  }

  async findAll(query: { vendorId?: string; status?: InvoiceStatus; page?: number; limit?: number }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const { vendorId, status } = query;
    const where: any = {};
    if (vendorId) where.vendorId = vendorId;
    if (status) where.status = status;

    const [data, total] = await Promise.all([
      this.prisma.invoice.findMany({
        where,
        include: {
          order: { include: { patient: { select: { firstName: true, lastName: true } } } },
          vendor: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.invoice.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id },
      include: {
        order: { include: { patient: true, clinic: true } },
        vendor: true,
      },
    });
    if (!invoice) throw new NotFoundException('Invoice not found');
    return invoice;
  }

  async updateStatus(id: string, status: InvoiceStatus, userId: string, ipAddress: string) {
    const invoice = await this.prisma.invoice.findUnique({ where: { id } });
    if (!invoice) throw new NotFoundException('Invoice not found');

    const data: any = { status };
    if (status === InvoiceStatus.SENT) data.issuedAt = new Date();
    if (status === InvoiceStatus.PAID) data.paidAt = new Date();

    const updated = await this.prisma.invoice.update({ where: { id }, data });

    await this.auditService.log({
      userId,
      action: 'INVOICE_STATUS_UPDATED',
      resourceType: 'Invoice',
      resourceId: id,
      ipAddress,
      oldValues: { status: invoice.status },
      newValues: { status },
    });

    return updated;
  }
}
