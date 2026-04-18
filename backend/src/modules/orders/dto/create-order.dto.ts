import {
  IsString,
  IsUUID,
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsEnum,
  Min,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export enum OrderUrgency {
  ROUTINE = 'ROUTINE',
  URGENT = 'URGENT',
  STAT = 'STAT',
}

export class CreateOrderDto {
  @ApiProperty()
  @IsUUID()
  clinicId: string;

  @ApiProperty()
  @IsUUID()
  patientId: string;

  @ApiProperty({ example: 'WHEELCHAIR' })
  @IsString()
  equipmentType: string;

  @ApiProperty({ example: 'Standard Manual Wheelchair 18" seat width' })
  @IsString()
  @MaxLength(500)
  equipmentDescription: string;

  @ApiPropertyOptional({ example: ['K0001'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  hcpcsCodes?: string[];

  @ApiPropertyOptional({ example: ['M54.5'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  diagnosisCodes?: string[];

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Transform(({ value }) => Number(value))
  quantity?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isRental?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(1)
  rentalDurationDays?: number;

  @ApiPropertyOptional({ enum: OrderUrgency, default: OrderUrgency.ROUTINE })
  @IsOptional()
  @IsEnum(OrderUrgency)
  urgency?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  prescribingPhysician?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  prescribingNPI?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  clinicalNotes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  deliveryAddress?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  deliveryCity?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  deliveryState?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  deliveryZip?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  deliveryNotes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  scheduledDelivery?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedCost?: number;
}
