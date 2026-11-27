//=======================================================================
// apps\api\src\company-hrd\jabatan-tugas\dto\update-jabatan-tugas.dto.ts
//=======================================================================

import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import { Transform, Type } from "class-transformer";

export class UpdateJabatanTugasDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  @Transform(({ value }) => value?.trim())
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  sort_order?: number;
}