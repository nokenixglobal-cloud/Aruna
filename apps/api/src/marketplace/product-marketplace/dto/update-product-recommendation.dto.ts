// apps/api/src/marketplace/product-recommendation/dto/update-product-recommendation.dto.ts

import {
  IsBoolean,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class UpdateProductRecommendationDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  recommendation_type?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  item_limit?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  sort_order?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsObject()
  config?: Record<string, any>;
}