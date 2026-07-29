//====================================================================
// D:\aruna\apps\api\src\company-hrd\jabatan\dto\create-jabatan.dto.ts
//====================================================================
import { IsOptional, IsString, MaxLength, IsInt, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateJabatanDto {
  @IsString()
  @MaxLength(150) // konsisten dengan entity
  @Transform(({ value }) => value?.trim())
  name: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  level: number;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  @MaxLength(500)
  description?: string;
}
