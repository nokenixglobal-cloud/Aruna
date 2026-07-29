//=======================================================
// D:\aruna\apps\api\src\marketplace\chat\chat.service.ts
//=======================================================


import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";
import { Message } from "./entities/message.entity";
import { Conversation } from "./entities/conversation.entity";
import { SendMessageDto } from "./dto/send-message.dto";

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Message) private msgRepo: Repository<Message>,
    @InjectRepository(Conversation) private convRepo: Repository<Conversation>,
    private dataSource: DataSource,
  ) {}

  // =====================================================
  // VALIDATE ACCESS
  // =====================================================
  private async validateConversationAccess(
    userId: string,
    conversationId: string,
  ) {
    const convo = await this.convRepo.findOne({
      where: { id: conversationId },
    });

    if (!convo) {
      throw new NotFoundException("Conversation not found");
    }

    // Saat ini tidak ada buyer/seller relation,
    // jadi hanya validasi existence saja.
    return convo;
  }
  // =====================================================
  // SEND MESSAGE
  // =====================================================
  async sendMessage(userId: string, dto: SendMessageDto) {
    await this.validateConversationAccess(userId, dto.conversationId);

    return this.dataSource.transaction(async (manager) => {
      const msg = manager.create(Message, {
        conversation_id: dto.conversationId,
        sender_id: userId,
        content: dto.content,
        message_type: dto.messageType || "text",
        is_read: false,
      });

      const saved = await manager.save(msg);

      return {
        success: true,
        message: saved,
      };
    });
  }

  // =====================================================
  // GET MESSAGES
  // =====================================================
  async getMessages(userId: string, conversationId: string) {
    await this.validateConversationAccess(userId, conversationId);

    const messages = await this.msgRepo.find({
      where: {
        conversation_id: conversationId,
        is_deleted: false,
      },
      order: { created_at: "ASC" },
    });

    return {
      success: true,
      messages,
    };
  }

  // =====================================================
  // UNREAD COUNT
  // =====================================================
  async getUnreadCount(userId: string) {
    const total = await this.msgRepo
      .createQueryBuilder("m")
      .innerJoin(
        Conversation,
        "c",
        "c.id = m.conversation_id",
      )
      .where("m.sender_id != :userId", { userId })
      .andWhere("m.is_read = false")
      .andWhere("m.is_deleted = false")
      .andWhere(
        "(c.buyer_id = :userId OR c.seller_id = :userId)",
        { userId },
      )
      .getCount();

    return {
      success: true,
      unread: total,
    };
  }

  // =====================================================
  // MARK AS READ
  // =====================================================
  async markConversationAsRead(userId: string, conversationId: string) {
    await this.validateConversationAccess(userId, conversationId);

    await this.msgRepo
      .createQueryBuilder()
      .update(Message)
      .set({ is_read: true })
      .where("conversation_id = :conversationId", { conversationId })
      .andWhere("sender_id != :userId", { userId })
      .andWhere("is_read = false")
      .execute();

    return {
      success: true,
    };
  }
}