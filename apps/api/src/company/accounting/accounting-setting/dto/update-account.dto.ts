//======================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\dto\update-account.dto.ts
//======================================================================================

import { PartialType, OmitType } from "@nestjs/mapped-types";
import { CreateAccountDto } from "./create-account.dto";
import { IsOptional, IsBoolean } from "class-validator";

export class UpdateAccountDto extends PartialType(
  OmitType(CreateAccountDto, [
  ] as const),
) {
  // ==== toggle status akun ====
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
