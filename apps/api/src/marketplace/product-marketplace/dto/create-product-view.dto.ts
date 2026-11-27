//========================================================
// apps\api\src\marketplace\dto\create-product-view.dto.ts
//========================================================

import { IsIn, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateProductViewDto {
  @IsUUID()
  product_id: string;

  @IsOptional()
  @IsIn(['PRODUCT', 'ASSEMBLED'])
  product_source?: 'PRODUCT' | 'ASSEMBLED';

  @IsOptional()
  @IsUUID()
  user_id?: string;

  @IsOptional()
  @IsString()
  session_id?: string;
}