//================================================
//apps\api\src\marketplace\chat\chat.controller.ts
//================================================

import {
  Controller,
  Post,
  Patch,
  Delete,
  Body,
  Get,
  Param,
  Req,
  UseGuards,
  ParseUUIDPipe,
} from "@nestjs/common";
import { ChatService } from "./chat.service";
import { SendMessageDto } from "./dto/send-message.dto";
import { StartConversationDto } from "./dto/start-conversation.dto";
import { EditMessageDto } from "./dto/edit-message.dto";
import { AuthGuard } from "@nestjs/passport";

@Controller("chat")
@UseGuards(AuthGuard("jwt-user")) // 🔐 Semua endpoint wajib login
export class ChatController {
  constructor(private chatService: ChatService) {}

  // =====================================
  // SEND MESSAGE
  // =====================================
  @Post("send")
  send(@Req() req, @Body() dto: SendMessageDto) {
    return this.chatService.sendMessage(req.user.id, dto);
  }

  @Get("conversations")
  listConversations(@Req() req) {
    return this.chatService.listConversations(req.user.id);
  }

  @Post("conversations")
  startConversation(
    @Req() req,
    @Body() dto: StartConversationDto,
  ) {
    return this.chatService.startConversation(req.user.id, dto);
  }

  // =====================================
  // GET UNREAD COUNT
  // =====================================
  @Get("unread-count")
  getUnreadCount(@Req() req) {
    return this.chatService.getUnreadCount(req.user.id);
  }

  // =====================================
  // GET MESSAGES BY CONVERSATION
  // =====================================
  @Get(":conversationId")
  getMessages(
    @Req() req,
    @Param("conversationId", new ParseUUIDPipe()) conversationId: string,
  ) {
    return this.chatService.getMessages(req.user.id, conversationId);
  }

  // =====================================
  // MARK CONVERSATION AS READ
  // =====================================
  @Post(":conversationId/read")
  markRead(
    @Req() req,
    @Param("conversationId", new ParseUUIDPipe()) conversationId: string,
  ) {
    return this.chatService.markConversationAsRead(
      req.user.id,
      conversationId,
    );
  }

  @Patch(":conversationId/messages/:messageId")
  editMessage(
    @Req() req,
    @Param("conversationId", new ParseUUIDPipe()) conversationId: string,
    @Param("messageId", new ParseUUIDPipe()) messageId: string,
    @Body() dto: EditMessageDto,
  ) {
    return this.chatService.editMessage(req.user.id, conversationId, messageId, dto.content);
  }

  @Delete(":conversationId/messages/:messageId")
  deleteMessage(
    @Req() req,
    @Param("conversationId", new ParseUUIDPipe()) conversationId: string,
    @Param("messageId", new ParseUUIDPipe()) messageId: string,
  ) {
    return this.chatService.deleteMessage(req.user.id, conversationId, messageId);
  }
}
