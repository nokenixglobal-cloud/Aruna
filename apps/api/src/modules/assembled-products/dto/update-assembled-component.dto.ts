//=======================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\dto\update-assembled-component.dto.ts
//=======================================================================================

import {
  IsString,
  IsUUID,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';

export class UpdateAssembledComponentDto {
  /* ================= RELATION ================= */

  @IsOptional()
  @IsUUID()
  product_id?: string | null;

  @IsOptional()
  @IsUUID()
  variant_id?: string | null;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string | null;

  /* ================= BASIC ================= */

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  unit_name?: string | null;

  /* ================= QUANTITY ================= */

  @IsOptional()
  @IsNumber()
  @Min(0)
  quantity?: number;

  /* ================= COST ================= */

  @IsOptional()
  @IsNumber()
  @Min(0)
  cost_per_unit?: number;
}