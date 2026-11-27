//=======================================================================
// apps\api\src\master\master-income-types\dto\update-income-type.dto.ts
//=======================================================================

import { PartialType } from "@nestjs/mapped-types";

import {
  IsBoolean,
  IsOptional,
} from "class-validator";

import { Transform } from "class-transformer";

import { CreateIncomeTypeDto } from "./create-income-type.dto";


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