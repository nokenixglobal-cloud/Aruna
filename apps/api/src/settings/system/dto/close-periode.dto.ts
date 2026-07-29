//=============================================================== 
// D:\aruna\apps\api\src\settings\system\dto\close-periode.dto.ts
//===============================================================

import { IsOptional, IsString, MaxLength } from "class-validator";

export class ClosePeriodeDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
