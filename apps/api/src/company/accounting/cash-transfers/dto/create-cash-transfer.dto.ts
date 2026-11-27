import { Type } from "class-transformer";
import { IsDateString, IsNumber, IsOptional, IsString, IsUUID, Min, MaxLength } from "class-validator";

export class CreateCashTransferDto {
  @IsUUID()
  from_account_id: string;

  @IsUUID()
  to_account_id: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  amount: number;

  @IsDateString()
  transfer_date: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}
