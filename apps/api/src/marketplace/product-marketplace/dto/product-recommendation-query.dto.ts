// apps/api/src/marketplace/product-recommendation/dto/product-recommendation-query.dto.ts

import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class ProductRecommendationQueryDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  recommendation_type?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}