//================================================================
// D:\aruna\apps\api\src\marketplace\chat\gateways\chat.gateway.ts
//================================================================

import {
  WebSocketGateway, WebSocketServer,
  SubscribeMessage, MessageBody, ConnectedSocket
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { ChatService } from "../chat.service";

@WebSocketGateway({ cors: true })
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  constructor(private chatService: ChatService) {}

  @SubscribeMessage("sendMessage")
  async handleMessage(
    @MessageBody() data: any,
    @ConnectedSocket() client: Socket,
  ) {
    const saved = await this.chatService.sendMessage(data.userId, data);
    this.server.to(data.conversationId).emit("newMessage", saved);
  }

  @SubscribeMessage("joinRoom")
  handleJoin(@MessageBody() room: string, @ConnectedSocket() client: Socket) {
    client.join(room);
  }
}
