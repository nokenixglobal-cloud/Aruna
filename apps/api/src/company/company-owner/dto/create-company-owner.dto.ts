//=====================================================================
// D:\aruna\apps\api\src\company\company-owner\dto\create-company-owner.dto.ts
//=====================================================================

import { IsNotEmpty, IsOptional, IsIn } from "class-validator";

export class CreateCompanyOwnerDto {
  @IsNotEmpty()
  full_name: string;

  @IsOptional()
  nik?: string;

  @IsOptional()
  npwp?: string;

  @IsOptional()
  birth_place?: string;

  @IsOptional()
  birth_date?: string;

  @IsOptional()
  address?: string;

  @IsIn(["PEMEGANG_SAHAM", "PENDIRI"])
  ownership_role: "PEMEGANG_SAHAM" | "PENDIRI";
}
