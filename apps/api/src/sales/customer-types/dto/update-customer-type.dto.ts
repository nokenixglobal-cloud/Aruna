//===========================================================================
// apps\api\src\sales\customer-types\dto\update-customer-type.dto.ts
//===========================================================================

import {
  IsUUID,
} from "class-validator";

import {
  PartialType,
} from "@nestjs/mapped-types";

import { CreateCustomerTypeDto } from "./create-customer-type.dto";

export class UpdateCustomerTypeDto extends PartialType(
  CreateCustomerTypeDto,
) {
  @IsUUID()
  id: string;
}