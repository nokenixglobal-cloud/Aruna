//==================================================================================
// D:\aruna\apps\api\src\modules\products\dto\product-variants\update-variant.dto.ts
//==================================================================================

import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsObject,
  Min,
} from 'class-validator';

export class UpdateVariantDto {
  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;

  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  units?: {
    unit_id: string;
    price: number;
    cost_price: number;
    barcode?: string;
    conversion?: number;
    is_base?: boolean;
  }[];  
  }
