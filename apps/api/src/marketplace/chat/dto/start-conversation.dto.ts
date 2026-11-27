//===========================================================
//apps\api\src\marketplace\chat\dto\start-conversation.dto.ts
//===========================================================

import { IsIn, IsOptional, IsUUID } from "class-validator";

export class StartConversationDto {
  @IsUUID()
  product_id: string;

  @IsOptional()
  @IsIn(["PRODUCT", "ASSEMBLED"])
  product_source?: "PRODUCT" | "ASSEMBLED";
}
