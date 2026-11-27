//===============================================================================
// apps\api\src\master\master-income-categories\dto\update-income-category.dto.ts
//===============================================================================

import { PartialType } from "@nestjs/mapped-types";

import {
  IsBoolean,
  IsOptional,
} from "class-validator";

import { Transform } from "class-transformer";

import { CreateIncomeCategoryDto } from "./create-income-category.dto";


export class UpdateIncomeCategoryDto extends PartialType(
  CreateIncomeCategoryDto,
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