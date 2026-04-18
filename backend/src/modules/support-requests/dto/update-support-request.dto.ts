import { IsString, IsOptional, IsEnum, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { SupportRequestStatus, SupportRequestPriority } from '@prisma/client';

export class UpdateSupportRequestDto {
  @ApiPropertyOptional({ enum: SupportRequestStatus })
  @IsOptional()
  @IsEnum(SupportRequestStatus)
  status?: SupportRequestStatus;

  @ApiPropertyOptional({ enum: SupportRequestPriority })
  @IsOptional()
  @IsEnum(SupportRequestPriority)
  priority?: SupportRequestPriority;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assignedToId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resolutionNote?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;
}
