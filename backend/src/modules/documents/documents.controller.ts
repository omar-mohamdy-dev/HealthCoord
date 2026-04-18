import {
  Controller, Get, Post, Delete, Body, Param, Query,
  Req, UploadedFile, UseInterceptors, ParseUUIDPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { DocumentType } from '@prisma/client';
import { Request } from 'express';

import { DocumentsService } from './documents.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('documents')
@ApiBearerAuth('access-token')
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a document (PDF, image, Word)' })
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Body('documentType') documentType: DocumentType,
    @Body('title') title?: string,
    @Body('description') description?: string,
    @Body('patientId') patientId?: string,
    @Body('orderId') orderId?: string,
    @Body('tags') tags?: string,
    @CurrentUser('id') userId?: string,
    @Req() req?: Request,
  ) {
    return this.documentsService.upload(
      file,
      userId,
      {
        documentType,
        title,
        description,
        tags: tags ? tags.split(',') : [],
        patientId,
        orderId,
      },
      req.ip,
    );
  }

  @Get()
  @ApiOperation({ summary: 'List documents' })
  findAll(
    @Query('patientId') patientId?: string,
    @Query('orderId') orderId?: string,
    @Query('documentType') documentType?: DocumentType,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.documentsService.findAll({ patientId, orderId, documentType, page, limit });
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Get signed download URL for document' })
  getDownloadUrl(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: any,
  ) {
    return this.documentsService.getDownloadUrl(id, userId, role);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a document' })
  delete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
    @Req() req: Request,
  ) {
    return this.documentsService.delete(id, userId, req.ip);
  }
}
