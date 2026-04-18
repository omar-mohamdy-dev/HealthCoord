import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignVendorDto {
  @ApiProperty()
  @IsUUID()
  vendorId: string;
}
