//======================================================
// apps\api\src\marketplace\chat\dto\send-message.dto.ts
//======================================================

import { IsIn, IsOptional, IsString, IsUUID, MaxLength, MinLength } from "class-validator";

export class SendMessageDto {
  @IsUUID()
  conversationId: string;

  @IsString()
  @MinLength(1)
  @MaxLength(10000)
  content: string;

  @IsOptional()
  @IsIn(["text"])
  messageType?: string;
}
