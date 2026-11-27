//======================================================================
// apps/api/src/modules/inventory/order/dto/update-order.dto.ts
//======================================================================

import {
  IsDateString,
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class UpdateOrderDto {
  //====================================================================
  // OWNERSHIP
  //====================================================================

  @IsOptional()
  @IsUUID()
  tenant_id?: string | null;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string | null;

  // Kompatibilitas request lama
  @IsOptional()
  @IsUUID()
  unit_id?: string | null;

  //====================================================================
  // ORDER
  //====================================================================

  @IsOptional()
  @IsString()
  order_number?: string;

  @IsOptional()
  @IsDateString()
  order_date?: string;

  @IsOptional()
  @IsString()
  status?: string;

  //====================================================================
  // AMOUNT
  //====================================================================

  @IsOptional()
  @IsNumber()
  @Min(0)
  total?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  total_amount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  dp?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  dp_amount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  tax_amount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  service_amount?: number;

  //====================================================================
  // CUSTOMER
  //====================================================================

  @IsOptional()
  @IsString()
  customer_name?: string | null;

  @IsOptional()
  @IsString()
  customer_phone?: string | null;

  @IsOptional()
  @IsEmail()
  customer_email?: string | null;

  @IsOptional()
  @IsString()
  customer_address?: string | null;

  @IsOptional()
  customer?: {
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
  };

  //====================================================================
  // PIC
  //====================================================================

  @IsOptional()
  @IsUUID()
  pic_id?: string | null;

  @IsOptional()
  @IsString()
  pic_name?: string | null;

  @IsOptional()
  @IsString()
  pic_phone?: string | null;

  @IsOptional()
  pic?: {
    id?: string;
    name?: string;
    phone?: string;
  };

  //====================================================================
  // PICKUP
  //====================================================================

  @IsOptional()
  @IsDateString()
  pickup_date?: string | null;

  @IsOptional()
  @IsString()
  pickup_time?: string | null;

  //====================================================================
  // STATUS
  //====================================================================

  @IsOptional()
  @IsString()
  payment_status?: string;

  @IsOptional()
  @IsString()
  production_status?: string;

  //====================================================================
  // NOTES
  //====================================================================

  @IsOptional()
  @IsString()
  notes?: string | null;
}