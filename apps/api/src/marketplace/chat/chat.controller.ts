//==========================================================
// D:\aruna\apps\api\src\marketplace\chat\chat.controller.ts
//==========================================================

import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Req,
  UseGuards,
  ParseUUIDPipe,
} from "@nestjs/common";
import { ChatService } from "./chat.service";
import { SendMessageDto } from "./dto/send-message.dto";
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
}