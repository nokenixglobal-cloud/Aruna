//====================================================================
// apps\api\src\productions\products\dto\products\query-product.dto.ts
//====================================================================

import {
  IsOptional,
  IsBoolean,
  IsString,
  IsUUID,
  IsNumber,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ProductQueryDto {
  /* ================= SEARCH ================= */

  @IsOptional()
  @IsString()
  search?: string;

  /* ================= FILTER ================= */

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  is_published?: boolean;

  @IsOptional()
  @IsUUID()
  product_type_id?: string;

  @IsOptional()
  @IsUUID()
  category_id?: string;

  @IsOptional()
  @IsUUID()
  tenant_id?: string;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string;

  /* ================= PAGINATION ================= */

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  page: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  limit: number = 20;
}
