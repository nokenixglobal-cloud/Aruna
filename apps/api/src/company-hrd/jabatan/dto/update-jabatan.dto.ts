//====================================================================
// D:\aruna\apps\api\src\company-hrd\jabatan\dto\update-jabatan.dto.ts
//====================================================================
import { IsOptional, IsString, MaxLength, IsInt, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class UpdateJabatanDto {
  @IsOptional()
  @IsString()
  @MaxLength(150) // konsisten dengan entity & create DTO
  @Transform(({ value }) => value?.trim())
  name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  level?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Transform(({ value }) => value?.trim())
  description?: string;
}
