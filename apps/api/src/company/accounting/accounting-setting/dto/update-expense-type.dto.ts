//===========================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\dto\update-expense-type.dto.ts
//===========================================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateExpenseTypeDto } from "./create-expense-type.dto";
import { IsOptional, IsBoolean } from "class-validator";
import { Transform } from "class-transformer";

export class UpdateExpenseTypeDto extends PartialType(CreateExpenseTypeDto) {
  @IsOptional()
  @IsBoolean({ message: "Status aktif harus bernilai boolean" })
  @Transform(({ value }) => value === true || value === "true")
  isActive?: boolean;
}
