//====================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\dto\add-assembled-component.dto.ts
//====================================================================================

import {
  IsString,
  IsUUID,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';

export class AddAssembledComponentDto {
  /* ================= RELATION ================= */

  @IsOptional()
  @IsUUID()
  product_id?: string | null;

  /* ================= BASIC ================= */

  @IsString()
  name: string;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string | null;

  /* ================= QUANTITY ================= */

  @IsNumber()
  @Min(0)
  quantity: number;

  /* ================= COST ================= */

  @IsNumber()
  @Min(0)
  cost_per_unit: number;
}