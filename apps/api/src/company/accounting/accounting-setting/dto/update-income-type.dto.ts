//=================================================================================
// apps\api\src\company\accounting\accounting-setting\dto\update-income-type.dto.ts
//=================================================================================

import {
  PartialType,
} from "@nestjs/mapped-types";

import {
  IsOptional,
  IsBoolean,
} from "class-validator";

import {
  Transform,
} from "class-transformer";

import {
  CreateIncomeTypeDto,
} from "./create-income-type.dto";


export class UpdateIncomeTypeDto extends PartialType(
  CreateIncomeTypeDto,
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