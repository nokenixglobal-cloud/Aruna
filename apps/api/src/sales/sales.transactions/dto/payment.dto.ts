// ====================================================================
// apps\api\src\sales\sales.transactions\dto\payment.dto.ts
// ====================================================================

import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class PaymentDto {
  @IsString()
  method: string;

  @IsIn(["full", "dp"])
  payMode: "full" | "dp";

  @IsNumber()
  paid: number;

  @IsNumber()
  total: number;

  @IsNumber()
  remaining: number;

  @IsOptional()
  @IsUUID()
  cash_account_id?: string | null;

  @IsOptional()
  @IsString()
  payment_channel?: string | null;
}