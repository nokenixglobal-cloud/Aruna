//=================================================================================
// apps\api\src\master\master-expense-categories\dto\update-expense-category.dto.ts
//=================================================================================

import { PartialType } from "@nestjs/mapped-types";

import {
  IsBoolean,
  IsOptional,
} from "class-validator";

import { Transform } from "class-transformer";

import { CreateExpenseCategoryDto } from "./create-expense-category.dto";

export class UpdateExpenseCategoryDto extends PartialType(
  CreateExpenseCategoryDto,
) {
  @IsOptional()
  @IsBoolean({
    message:
      "Status aktif harus bernilai boolean",
  })
  @Transform(({ value }) =>
    value === true ||
    value === "true",
  )
  is_active?: boolean;
}

