//=======================================================================
// apps\api\src\company-hrd\jabatan-tugas\dto\create-jabatan-tugas.dto.ts
//=======================================================================

import {
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import { Transform, Type } from "class-transformer";

export class CreateJabatanTugasDto {
  @IsString()
  @MaxLength(2000)
  @Transform(({ value }) => value?.trim())
  description: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  sort_order: number;
}