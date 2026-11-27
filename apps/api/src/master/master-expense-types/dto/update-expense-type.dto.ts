//========================================================================
// apps\api\src\master\master-expense-types\dto\update-expense-type.dto.ts
//========================================================================

import { PartialType } from "@nestjs/mapped-types";

import {
  IsBoolean,
  IsOptional,
} from "class-validator";

import { Transform } from "class-transformer";

import { CreateExpenseTypeDto } from "./create-expense-type.dto";

export class UpdateExpenseTypeDto extends PartialType(
  CreateExpenseTypeDto,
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

