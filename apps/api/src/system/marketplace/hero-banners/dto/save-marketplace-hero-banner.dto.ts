import { Type } from "class-transformer";
import { IsBoolean, IsInt, IsOptional, IsString, MaxLength, Min } from "class-validator";

export class SaveMarketplaceHeroBannerDto {
  @IsOptional() @IsString() @MaxLength(160) title?: string | null;
  @IsOptional() @IsString() @MaxLength(500) subtitle?: string | null;
  @IsString() @MaxLength(600) image_url: string;
  @IsOptional() @IsString() @MaxLength(200) image_alt?: string | null;
  @IsOptional() @IsString() @MaxLength(80) button_text?: string | null;
  @IsOptional() @IsString() @MaxLength(500) button_url?: string | null;
  @IsOptional() @IsBoolean() is_active?: boolean;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) sort_order?: number;
  @IsOptional() @IsString() starts_at?: string | null;
  @IsOptional() @IsString() ends_at?: string | null;
}
