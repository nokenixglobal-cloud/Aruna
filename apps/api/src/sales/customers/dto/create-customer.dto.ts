//===================================================================
// apps\api\src\sales\customers\dto\create-customer.dto.ts
//===================================================================

import {
  IsUUID,
  IsOptional,
  IsString,
  IsNumber,
  IsArray,
  IsBoolean,
  IsDate,
  IsEmail,
  IsInt,
  MaxLength,
} from "class-validator";


export class CreateCustomerDto {
  /* =====================================================
     OWNERSHIP

     TENANT:
       tenant_id wajib
       company_id NULL
       unit_uuid NULL

     COMPANY / UNIT:
       tenant_id NULL
       company_id wajib
       unit_uuid wajib

     Validasi kombinasi ownership dilakukan di service.
  ===================================================== */

  @IsOptional()
  @IsUUID()
  tenant_id?: string;

  @IsOptional()
  @IsUUID()
  company_id?: string;

  @IsOptional()
  @IsUUID()
  unit_uuid?: string;


  /* =====================================================
     RELATION
  ===================================================== */

  @IsOptional()
  @IsUUID()
  user_id?: string;

  @IsOptional()
  @IsUUID()
  customer_type_id?: string;

  @IsOptional()
  @IsUUID()
  anggota_id?: string;


  /* =====================================================
     BASIC IDENTITY
  ===================================================== */

  @IsOptional()
  @IsString()
  @MaxLength(50)
  code?: string;

  @IsString()
  @MaxLength(150)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  legal_name?: string;

  /*
   * Wajib karena database customers.phone NOT NULL.
   */
  @IsString()
  @MaxLength(20)
  phone: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email?: string;

  @IsOptional()
  @IsString()
  address?: string;


  /* =====================================================
     LEGALITAS
  ===================================================== */

  @IsOptional()
  @IsString()
  @MaxLength(30)
  npwp?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  nib?: string;


  /* =====================================================
     CUSTOMER PROFILE
  ===================================================== */

  @IsOptional()
  @IsString()
  @MaxLength(50)
  customer_category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  customer_group?: string;

  @IsOptional()
  @IsDate()
  birth_date?: Date;

  @IsOptional()
  @IsDate()
  established_date?: Date;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  gender?: string;

  @IsOptional()
  @IsBoolean()
  is_company?: boolean;


  /* =====================================================
     PIC
  ===================================================== */

  @IsOptional()
  @IsString()
  @MaxLength(150)
  pic_name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  pic_phone?: string;


  /* =====================================================
     BANK
  ===================================================== */

  @IsOptional()
  @IsString()
  @MaxLength(100)
  bank_name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  bank_account?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  bank_account_name?: string;


  /* =====================================================
     BUSINESS
  ===================================================== */

  @IsOptional()
  @IsArray()
  @IsString({
    each: true,
  })
  tags?: string[];

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsNumber()
  credit_limit?: number;

  @IsOptional()
  @IsInt()
  payment_term?: number;

   @IsOptional()
   @IsNumber()
   default_discount?: number;

  @IsOptional()
  @IsNumber()
  total_transaction?: number;

  @IsOptional()
  @IsInt()
  loyalty_point?: number;

  @IsOptional()
  @IsDate()
  last_transaction_date?: Date;


  /* =====================================================
     DOCUMENT
  ===================================================== */

  @IsOptional()
  @IsArray()
  @IsString({
    each: true,
  })
  document_urls?: string[];


  /* =====================================================
     STATUS
  ===================================================== */

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  is_default?: boolean;


  /* =====================================================
     SOURCE
  ===================================================== */

  @IsOptional()
  @IsString()
  @MaxLength(30)
  source?: string;
}

