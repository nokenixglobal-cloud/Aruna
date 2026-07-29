// ====================================================================
// D:\aruna\apps\api\src\sales\sales.transactions\dto\pos-item.dto.ts
// ====================================================================

import {
  IsNumber,
  IsString,
  IsOptional,
  IsUUID,
} from 'class-validator';

export class PosItemDto {
  @IsOptional()
  @IsString()
  product_id?: string;

  @IsOptional()
  @IsString()
  assembled_template_id?: string;

  @IsOptional()
  @IsString()
  variant_id?: string;

  @IsString()
  name: string;

  @IsNumber()
  qty: number;

  @IsOptional()
  @IsUUID()
  unit_id?: string;

  @IsNumber()
  price: number;

  @IsNumber()
  subtotal: number;

  @IsOptional()
  meta?: any;  
}