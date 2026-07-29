//==========================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\dto\update-income-type.dto.ts
//==========================================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateIncomeTypeDto } from "./create-income-type.dto";
import { IsOptional, IsBoolean } from "class-validator";
import { Transform } from "class-transformer";

export class UpdateIncomeTypeDto extends PartialType(CreateIncomeTypeDto) {

  @IsOptional()
  @Transform(({ value }) => {
    if (value === true || value === "true") return true;
    if (value === false || value === "false") return false;
    return value;
  })
  @IsBoolean()
  is_active?: boolean;

}