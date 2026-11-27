//======================================================================
// apps/api/src/core/menu-company-type/dto/update-menu-company-type.dto.ts
//======================================================================

import { PartialType } from "@nestjs/mapped-types";

import { CreateMenuCompanyTypeDto } from "./create-menu-company-type.dto";

export class UpdateMenuCompanyTypeDto extends PartialType(
  CreateMenuCompanyTypeDto,
) {}