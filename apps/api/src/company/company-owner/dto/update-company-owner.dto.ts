//=====================================================================
// D:\aruna\apps\api\src\company\company-owner\dto\update-company-owner.dto.ts
//=====================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateCompanyOwnerDto } from "./create-company-owner.dto";

export class UpdateCompanyOwnerDto extends PartialType(
  CreateCompanyOwnerDto
) {}
