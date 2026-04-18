import { IsString, IsArray, IsUUID, IsOptional, MinLength, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SendMessageDto {
  @ApiProperty({ example: ['uuid-of-recipient'] })
  @IsArray()
  @IsUUID('4', { each: true })
  recipientIds: string[];

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(10000)
  content: string;

  @ApiPropertyOptional({ description: 'Thread ID to continue existing conversation' })
  @IsOptional()
  @IsString()
  threadId?: string;

  @ApiPropertyOptional({ description: 'Link message to an order' })
  @IsOptional()
  @IsUUID()
  orderId?: string;
}
