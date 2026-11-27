//=================================================================================
// apps\api\src\master\master-expense-categories\dto\create-expense-category.dto.ts
//=================================================================================

import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";

import { Transform } from "class-transformer";

export class CreateExpenseCategoryDto {
  @IsNotEmpty({
    message: "Nama kategori wajib diisi",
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

