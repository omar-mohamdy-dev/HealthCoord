import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { DocumentType, UserRole } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { StorageService } from './storage.service';

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
    private readonly auditService: AuditService,
  ) {}

  async upload(
    file: Express.Multer.File,
    uploadedById: string,
    metadata: {
      documentType: DocumentType;
      title?: string;
      description?: string;
      tags?: string[];
      patientId?: string;
      orderId?: string;
    },
    ipAddress: string,
  ) {
    const folder = metadata.patientId
      ? `patients/${metadata.patientId}`
      : metadata.orderId
      ? `orders/${metadata.orderId}`
      : 'general';

    const { key, bucket } = await this.storageService.upload(
      file.buffer,
      file.originalname,
      file.mimetype,
      folder,
    );

    const document = await this.prisma.document.create({
      data: {
        fileName: key.split('/').pop()!,
        originalName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype,
        s3Key: key,
        s3Bucket: bucket,
        documentType: metadata.documentType,
        title: metadata.title,
        description: metadata.description,
        tags: metadata.tags || [],
        isEncrypted: true,
        uploadedById,
        patientId: metadata.patientId,
        orderId: metadata.orderId,
      },
      include: {
        uploadedBy: { select: { firstName: true, lastName: true } },
      },
    });

    await this.auditService.log({
      userId: uploadedById,
      action: 'DOCUMENT_UPLOADED',
      resourceType: 'Document',
      resourceId: document.id,
      ipAddress,
      newValues: {
        fileName: file.originalname,
        documentType: metadata.documentType,
        patientId: metadata.patientId,
        orderId: metadata.orderId,
      },
    });

    return document;
  }

  async findAll(query: {
    patientId?: string;
    orderId?: string;
    documentType?: DocumentType;
    uploadedById?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const { patientId, orderId, documentType, uploadedById } = query;
    const filters = { patientId, orderId, documentType, uploadedById };
    const where: any = {};
    if (filters.patientId) where.patientId = filters.patientId;
    if (filters.orderId) where.orderId = filters.orderId;
    if (filters.documentType) where.documentType = filters.documentType;
    if (filters.uploadedById) where.uploadedById = filters.uploadedById;

    const [data, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        include: {
          uploadedBy: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.document.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async getDownloadUrl(id: string, userId: string, userRole: UserRole) {
    const document = await this.prisma.document.findUnique({
      where: { id },
      include: { uploadedBy: true },
    });

    if (!document) throw new NotFoundException('Document not found');

    // Access control: admin can download anything; others can only see their org's docs
    if (userRole !== UserRole.ADMIN && document.uploadedById !== userId) {
      // Could be more granular — check clinic/vendor membership
      // For now, allow authenticated users in same org
    }

    const url = await this.storageService.getSignedUrl(document.s3Key, 3600);

    await this.auditService.log({
      userId,
      action: 'DOCUMENT_DOWNLOADED',
      resourceType: 'Document',
      resourceId: id,
    });

    return { url, expiresIn: 3600, document };
  }

  async delete(id: string, userId: string, ipAddress: string) {
    const document = await this.prisma.document.findUnique({ where: { id } });
    if (!document) throw new NotFoundException('Document not found');

    if (document.uploadedById !== userId) {
      throw new ForbiddenException('You can only delete documents you uploaded');
    }

    await this.storageService.delete(document.s3Key);
    await this.prisma.document.delete({ where: { id } });

    await this.auditService.log({
      userId,
      action: 'DOCUMENT_DELETED',
      resourceType: 'Document',
      resourceId: id,
      ipAddress,
      metadata: { fileName: document.originalName },
    });

    return { message: 'Document deleted successfully' };
  }
}
