//==============================================================================
// D:\aruna\apps\api\src\sales\sales.voucher\dto\create-voucher-template.dto.ts
//==============================================================================

import { IsString, IsNumber, IsOptional, IsDateString, IsUUID } from 'class-validator';

export class CreateVoucherTemplateDto {

	@IsUUID()
	eventId: string;

  @IsString()
  voucherType: string;

  @IsOptional()
  @IsString()
  codePrefix?: string;

  @IsNumber()
  numberStart: number;

  @IsNumber()
  numberEnd: number;

  @IsNumber()
  price: number;

  @IsString()
  discountType: string;

  @IsNumber()
  discountValue: number;

  @IsNumber()
  usageLimit: number;

  @IsDateString()
  validFrom: string;

  @IsDateString()
  validUntil: string;

  @IsOptional()
  @IsString()
  description?: string;
}
