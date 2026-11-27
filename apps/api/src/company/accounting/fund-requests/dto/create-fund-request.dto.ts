//====================================================================================
// apps\api\src\company\accounting\fund-requests\dto\create-fund-request.dto.ts
//====================================================================================

import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateIf,
} from "class-validator";
import { Type } from "class-transformer";

/* =========================================================
   DTO
========================================================= */

export class CreateFundRequestDto {
  /* =======================================================
     BUDGET CONTEXT
  ======================================================= */

  @IsUUID()
  @IsNotEmpty()
  budget_id: string;

  @IsUUID()
  @IsNotEmpty()
  budget_item_id: string;

  /* =======================================================
     AMOUNT
  ======================================================= */

  @IsNumber()
  @Type(() => Number)
  @Min(1)
  amount: number;

  @IsOptional()
  @IsUUID()
  tax_type_id?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  tax_rate?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  tax_amount?: number;

  /* =======================================================
     REQUEST INFORMATION
  ======================================================= */

  @IsDateString()
  @IsNotEmpty()
  needed_date: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  invoice_number?: string;

  /* =======================================================
     RECEIVER
  ======================================================= */

  @IsString()
  @IsNotEmpty()
  receiver_name: string;

  @IsOptional()
  @IsString()
  receiver_phone?: string;

  /* =======================================================
     PAYMENT METHOD
  ======================================================= */

  @IsIn(["cash", "transfer"])
  payment_method: "cash" | "transfer";

  /* =======================================================
     BANK INFORMATION
     
     Wajib hanya ketika payment_method = transfer.
  ======================================================= */

  @ValidateIf(
    (dto) =>
      dto.payment_method === "transfer",
  )
  @IsString()
  @IsNotEmpty()
  bank_name?: string;

  @ValidateIf(
    (dto) =>
      dto.payment_method === "transfer",
  )
  @IsString()
  @IsNotEmpty()
  bank_account?: string;

  @ValidateIf(
    (dto) =>
      dto.payment_method === "transfer",
  )
  @IsString()
  @IsNotEmpty()
  bank_account_name?: string;

  /* =======================================================
     ATTACHMENT
     
     File tidak divalidasi di DTO ini karena akan
     ditangani oleh Multer/interceptor di controller.
  ======================================================= */

  @IsOptional()
  @IsString()
  attachment?: string;
}
