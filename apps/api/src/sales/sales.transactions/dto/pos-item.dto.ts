// ====================================================================
// apps\api\src\sales\sales.transactions\dto\pos-item.dto.ts
// ====================================================================

import {
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class PosItemDto {
  @IsOptional()
  @IsString()
  product_id?: string;

  @IsOptional()
  @IsString()
  assembled_id?: string;

  @IsOptional()
  @IsString()
  variant_id?: string;

  @IsOptional()
  @IsUUID()
  warehouse_id?: string;

  @IsString()
  name: string;

  @IsNumber()
  qty: number;

  /**
   * Unit yang terkait dengan item.
   * Jika tidak dikirim, service akan menggunakan
   * scope unit dari checkout.
   */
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