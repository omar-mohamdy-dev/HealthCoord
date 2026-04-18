import {
  IsString, IsUUID, IsOptional, IsNumber, IsBoolean, IsDateString, Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateInsuranceDto {
  @ApiProperty() @IsUUID() patientId: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() orderId?: string;

  @ApiProperty() @IsString() primaryPayerName: string;
  @ApiProperty() @IsString() primaryPayerId: string;
  @ApiProperty() @IsString() primaryPolicyNumber: string;
  @ApiPropertyOptional() @IsOptional() @IsString() primaryGroupNumber?: string;
  @ApiProperty() @IsString() primaryMemberId: string;
  @ApiProperty() @IsString() primaryHolderName: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() primaryHolderDOB?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() primaryEffectiveDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() primaryTerminationDate?: string;

  @ApiPropertyOptional() @IsOptional() @IsString() secondaryPayerName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() secondaryPolicyNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() secondaryMemberId?: string;

  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) deductible?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) deductibleMet?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) outOfPocketMax?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) outOfPocketMet?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) copay?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) coinsurance?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() priorAuthRequired?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString() priorAuthNumber?: string;
}
