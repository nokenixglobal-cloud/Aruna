//=================================================================
// apps\api\src\company\company-supplier\dto\update-supplier.dto.ts
//=================================================================

import {
  PartialType,
} from "@nestjs/mapped-types";

import {
  IsUUID,
} from "class-validator";

import {
  CreateSupplierDto,
} from "./create-supplier.dto";

export class UpdateSupplierDto
  extends PartialType(
    CreateSupplierDto,
  ) {

  @IsUUID()
  supplier_uuid: string;
}

