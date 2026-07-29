//=================================================================
// D:\aruna\apps\api\src\settings\system\dto\format-settings.dto.ts
//=================================================================

import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  Min,
  MaxLength,
} from "class-validator";
import { Transform } from "class-transformer";

export class UpdateFormatSettingsDto {
  // ================= FORMAT ANGKA =================

  @IsIn([".", ",", "space", "none"], {
    message: "thousand_separator tidak valid",
  })
  thousand_separator: "." | "," | "space" | "none";

  @IsIn([",", "."], {
    message: "decimal_separator harus ',' atau '.'",
  })
  decimal_separator: "," | ".";

  @Transform(({ value }) => Number(value))
  @IsInt({ message: "decimal_digits harus angka bulat" })
  @Min(0, { message: "decimal_digits minimal 0" })
  @Max(6, { message: "decimal_digits maksimal 6" })
  decimal_digits: number;

  // ================= FORMAT MATA UANG =================

  @IsString({ message: "currency_symbol harus string" })
  @IsNotEmpty({ message: "currency_symbol tidak boleh kosong" })
  @MaxLength(10, { message: "currency_symbol maksimal 10 karakter" })
  currency_symbol: string;

  @IsIn(["before", "after"], {
    message: "currency_position harus 'before' atau 'after'",
  })
  currency_position: "before" | "after";

  @Transform(({ value }) => Boolean(value))
  @IsBoolean({ message: "currency_space harus boolean" })
  currency_space: boolean;

  // ================= FORMAT PERSENTASE =================

  @Transform(({ value }) => Number(value))
  @IsInt({ message: "percent_decimal harus angka bulat" })
  @Min(0, { message: "percent_decimal minimal 0" })
  @Max(6, { message: "percent_decimal maksimal 6" })
  percent_decimal: number;
}
