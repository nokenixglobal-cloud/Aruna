//===============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\dto\update-expense-category.dto.ts
//===============================================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateExpenseCategoryDto } from "./create-expense-category.dto";
import { IsOptional, IsBoolean, IsString } from "class-validator";
import { Transform } from "class-transformer";

export class UpdateExpenseCategoryDto extends PartialType(CreateExpenseCategoryDto) {
  @IsOptional()
  @IsBoolean({ message: "Status aktif harus bernilai boolean" })
  @Transform(({ value }) => value === true || value === "true")
  is_active?: boolean; // ✅ SAMAKAN DENGAN SERVICE

  @IsOptional()
  @IsString()
  password?: string; // 🔐 untuk aksi sensitif
}
