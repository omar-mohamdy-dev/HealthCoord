import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/send-message.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('messages')
@ApiBearerAuth('access-token')
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @ApiOperation({ summary: 'Send a message' })
  send(@Body() dto: SendMessageDto, @CurrentUser('id') userId: string) {
    return this.messagesService.sendMessage(dto, userId);
  }

  @Get('inbox')
  @ApiOperation({ summary: 'Get message inbox (thread list)' })
  inbox(
    @CurrentUser('id') userId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.messagesService.getInbox(userId, page, limit);
  }

  @Get('thread/:threadId')
  @ApiOperation({ summary: 'Get all messages in a thread' })
  getThread(@Param('threadId') threadId: string, @CurrentUser('id') userId: string) {
    return this.messagesService.getThread(threadId, userId);
  }
}
