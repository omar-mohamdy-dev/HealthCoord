import { IsEnum, IsOptional, IsString, IsNumber, IsDateString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { InsuranceStatus } from '@prisma/client';

export class VerifyInsuranceDto {
  @ApiProperty({ enum: InsuranceStatus })
  @IsEnum(InsuranceStatus)
  status: InsuranceStatus;

  @ApiPropertyOptional() @IsOptional() @IsString() coverageNotes?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() denialReason?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() priorAuthNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() priorAuthStatus?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() priorAuthExpires?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) deductible?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) deductibleMet?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) copay?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) coinsurance?: number;
}
