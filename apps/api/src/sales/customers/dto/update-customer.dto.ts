//=================================================================
// apps\api\src\sales\customers\dto\update-customer.dto.ts
//=================================================================

import {
  PartialType,
} from "@nestjs/mapped-types";

import {
  IsUUID,
} from "class-validator";

import {
  CreateCustomerDto,
} from "./create-customer.dto";


export class UpdateCustomerDto
  extends PartialType(CreateCustomerDto) {

  /* =====================================================
     CUSTOMER ID
  ===================================================== */

  @IsUUID()
  id: string;
}

