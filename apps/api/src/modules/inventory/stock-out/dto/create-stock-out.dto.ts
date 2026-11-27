//===================================================================
// apps\api\src\modules\inventory\stock-out\dto\create-stock-out.dto.ts
//===================================================================

import { Type } from 'class-transformer';

import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';

// ===================================================================
// STOCK OUT ITEM
// ===================================================================

export class CreateStockOutItemDto {
  @IsUUID()
  @IsNotEmpty()
  product_id: string;

  @IsOptional()
  @IsUUID()
  variant_id?: string | null;

  @IsUUID()
  @IsNotEmpty()
  warehouse_id: string;

  @IsPositive()
  quantity: number;

  @IsOptional()
  @IsUUID()
  unit_id?: string | null;

  @IsOptional()
  @IsString()
  note?: string;
}

// ===================================================================
// STOCK OUT
// ===================================================================

export class CreateStockOutDto {
  /**
   * Scope tenant.
   *
   * Jika tenant_id diisi:
   * - unit_uuid harus NULL
   * - company_id akan NULL
   */
  @IsOptional()
  @IsUUID()
  tenant_id?: string | null;

  /**
   * Scope unit/company.
   *
   * Jika unit_uuid diisi:
   * - tenant_id harus NULL
   * - company_id di-resolve dari companies.company_units
   */
  @IsOptional()
  @IsUUID()
  unit_uuid?: string | null;

  /**
   * Warehouse header.
   *
   * Tetap dipertahankan untuk kompatibilitas
   * dengan DTO Stock In.
   */
  @IsOptional()
  @IsUUID()
  warehouse_id?: string | null;

  @IsOptional()
  @IsString()
  reason?: string;

  @IsOptional()
  @IsDateString()
  movement_date?: string;

  @IsOptional()
  @IsString()
  reference_number?: string;

  @IsOptional()
  @IsString()
  note?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateStockOutItemDto)
  items: CreateStockOutItemDto[];
}