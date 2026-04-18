import { PartialType, OmitType } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';
import { CreateOrderDto } from './create-order.dto';

export class UpdateOrderDto extends PartialType(
  OmitType(CreateOrderDto, ['clinicId', 'patientId'] as const),
) {
  @IsOptional()
  @IsUUID()
  vendorId?: string;
}