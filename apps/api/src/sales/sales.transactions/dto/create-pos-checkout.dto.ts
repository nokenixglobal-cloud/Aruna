// ====================================================================
// apps\api\src\sales\sales.transactions\dto\create-pos-checkout.dto.ts
// ====================================================================

import {
  IsArray,
  IsEmail,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import { PosItemDto } from './pos-item.dto';
import { PaymentDto } from './payment.dto';

// ====================================================================
// CUSTOMER
// ====================================================================

export class CustomerDto {
  @IsOptional()
  @IsUUID()
  id?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsNumber()
  credit_limit?: number;
}

// ====================================================================
// TOTALS
// ====================================================================

export class TotalsDto {
  @IsNumber()
  subtotal: number;

  @IsNumber()
  discount: number;

  @IsNumber()
  tax: number;

  @IsNumber()
  service: number;

  @IsNumber()
  grand_total: number;
}

// ====================================================================
// POS CHECKOUT
// ====================================================================

export class CreatePosCheckoutDto {
  /**
   * Scope tenant.
   *
   * Jika tenant_id diisi:
   * - tenant_id = tenant_id
   * - unit_uuid = NULL
   *
   * Jika tenant_id tidak diisi:
   * - service menggunakan unitId dari route
   * - tenant_id = NULL
   * - unit_uuid = unitId
   */
  @IsOptional()
  @IsUUID()
  tenant_id?: string;

  // ================================================================
  // CUSTOMER
  // ================================================================

  @IsObject()
  @ValidateNested()
  @Type(() => CustomerDto)
  customer: CustomerDto;

  // ================================================================
  // PAYMENT
  // ================================================================

  @IsObject()
  @ValidateNested()
  @Type(() => PaymentDto)
  payment: PaymentDto;

  /**
   * Rekening yang digunakan untuk menerima pembayaran.
   *
   * Contoh:
   * - Kas Kecil
   * - Mandiri 16562145
   * - BRI 123456789
   * - BCA 987654321
   *
   * ID ini mengacu langsung ke:
   * finance.cash_accounts.id
   *
   * cash.service.ts akan menggunakan ID ini
   * untuk menentukan rekening yang menerima pembayaran.
   */
  @IsOptional()
  @IsUUID()
  cash_account_id?: string;

  // ================================================================
  // TOTALS
  // ================================================================

  @IsObject()
  @ValidateNested()
  @Type(() => TotalsDto)
  totals: TotalsDto;

  // ================================================================
  // ITEMS
  // ================================================================

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PosItemDto)
  items: PosItemDto[];

  // ================================================================
  // ORDER
  // ================================================================

  @IsOptional()
  @IsUUID()
  order_id?: string;

  // ================================================================
  // WAREHOUSE
  // ================================================================

  /**
   * Warehouse yang digunakan untuk pengurangan stok.
   *
   * Jika tidak dikirim, service dapat menentukan
   * warehouse aktif sesuai scope.
   */
  @IsOptional()
  @IsUUID()
  warehouse_id?: string;
}