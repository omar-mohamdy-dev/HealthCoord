import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { SendMessageDto } from './dto/send-message.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async sendMessage(dto: SendMessageDto, senderId: string) {
    // threadId groups related messages
    const threadId = dto.threadId || uuidv4();

    const message = await this.prisma.message.create({
      data: {
        threadId,
        senderId,
        orderId: dto.orderId,
        content: dto.content,
        isEncrypted: true,
        recipients: {
          create: dto.recipientIds.map((recipientId) => ({
            recipientId,
            status: 'SENT',
          })),
        },
      },
      include: {
        sender: { select: { id: true, firstName: true, lastName: true, role: true, avatarUrl: true } },
        recipients: {
          include: {
            recipient: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
    });

    // Notify recipients
    for (const { recipientId } of message.recipients) {
      await this.notificationsService.create(recipientId, {
        type: 'MESSAGE_RECEIVED',
        title: `New message from ${message.sender.firstName} ${message.sender.lastName}`,
        body: dto.content.substring(0, 100),
        actionUrl: `/messages?threadId=${threadId}`,
        metadata: { messageId: message.id, threadId, senderId },
      });
    }

    return message;
  }

  async getThread(threadId: string, userId: string) {
    // Verify user is part of this thread
    const participation = await this.prisma.messageRecipient.findFirst({
      where: { message: { threadId }, recipientId: userId },
    });

    const isSender = await this.prisma.message.findFirst({
      where: { threadId, senderId: userId },
    });

    if (!participation && !isSender) {
      throw new ForbiddenException('Access denied to this thread');
    }

    // Mark messages as read
    await this.prisma.messageRecipient.updateMany({
      where: { message: { threadId }, recipientId: userId, status: { not: 'READ' } },
      data: { status: 'READ', readAt: new Date() },
    });

    return this.prisma.message.findMany({
      where: { threadId },
      include: {
        sender: { select: { id: true, firstName: true, lastName: true, role: true, avatarUrl: true } },
        recipients: {
          include: { recipient: { select: { id: true, firstName: true, lastName: true } } },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getInbox(userId: string, page = 1, limit = 20) {
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 20;
    const offset = (pageNum - 1) * limitNum;

    // Get unique threads the user is part of (IDs stored as text, no uuid cast)
    const threads = await this.prisma.$queryRawUnsafe<any[]>(`
      SELECT m.thread_id,
        MAX(m.created_at) as last_message_at,
        COUNT(mr.id) FILTER (WHERE mr.recipient_id = '${userId}' AND mr.status != 'READ') as unread_count
      FROM messages m
      LEFT JOIN message_recipients mr ON mr.message_id = m.id
      WHERE m.sender_id = '${userId}' OR mr.recipient_id = '${userId}'
      GROUP BY m.thread_id
      ORDER BY last_message_at DESC
      LIMIT ${limitNum} OFFSET ${offset}
    `);

    // Get latest message in each thread
    const enriched = await Promise.all(
      threads.map(async (thread) => {
        const lastMessage = await this.prisma.message.findFirst({
          where: { threadId: thread.thread_id },
          orderBy: { createdAt: 'desc' },
          include: {
            sender: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
          },
        });
        return { threadId: thread.thread_id, unreadCount: Number(thread.unread_count), lastMessage };
      }),
    );

    return { data: enriched, meta: { page, limit } };
  }
}
