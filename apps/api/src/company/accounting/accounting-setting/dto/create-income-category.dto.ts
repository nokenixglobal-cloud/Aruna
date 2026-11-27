//=====================================================================================
// apps\api\src\company\accounting\accounting-setting\dto\create-income-category.dto.ts
//=====================================================================================

import {
  IsNotEmpty,
  IsString,
  IsOptional,
  MaxLength,
} from "class-validator";

import { Transform } from "class-transformer";


export class CreateIncomeCategoryDto {

  @IsNotEmpty({
    message:
      "Nama kategori pemasukan wajib diisi",
  })
  @IsString()
  @MaxLength(150, {
    message:
      "Nama kategori maksimal 150 karakter",
  })
  @Transform(({ value }) =>
    typeof value === "string"
      ? value.trim()
      : value,
  )
  name: string;


  @IsOptional()
  @IsString()
  @MaxLength(500, {
    message:
      "Deskripsi maksimal 500 karakter",
  })
  @Transform(({ value }) =>
    typeof value === "string"
      ? value.trim()
      : value,
  )
  description?: string | null;
}