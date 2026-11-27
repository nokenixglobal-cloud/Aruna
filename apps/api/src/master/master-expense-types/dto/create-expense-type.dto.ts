//========================================================================
// apps\api\src\master\master-expense-types\dto\create-expense-type.dto.ts
//========================================================================

import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from "class-validator";

import { Transform } from "class-transformer";

export class CreateExpenseTypeDto {
  @IsNotEmpty({
    message:
      "Kategori pengeluaran wajib dipilih",
  })
  @IsUUID("4", {
    message:
      "ID kategori tidak valid",
  })
  categoryId: string;

  @IsNotEmpty({
    message:
      "Nama jenis pengeluaran wajib diisi",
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

