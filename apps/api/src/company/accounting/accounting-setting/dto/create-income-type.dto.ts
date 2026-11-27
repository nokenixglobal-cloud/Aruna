//=================================================================================
// apps\api\src\company\accounting\accounting-setting\dto\create-income-type.dto.ts
//=================================================================================

import {
  IsNotEmpty,
  IsString,
  IsUUID,
  IsOptional,
  MaxLength,
} from "class-validator";

import { Transform } from "class-transformer";


export class CreateIncomeTypeDto {

  @IsNotEmpty({
    message:
      "Kategori pemasukan wajib dipilih",
  })
  @IsUUID("4", {
    message:
      "ID kategori tidak valid",
  })
  categoryId: string;


  @IsNotEmpty({
    message:
      "Nama jenis pemasukan wajib diisi",
  })
  @IsString()
  @MaxLength(150, {
    message:
      "Nama jenis maksimal 150 karakter",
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