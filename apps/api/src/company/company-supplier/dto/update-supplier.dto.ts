//=================================================================
// apps\api\src\company\company-supplier\dto\update-supplier.dto.ts
//=================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateSupplierDto } from "./create-supplier.dto";
import { IsUUID } from "class-validator";

export class UpdateSupplierDto extends PartialType(CreateSupplierDto) {
  @IsUUID()
  supplier_uuid: string;
}