//=================================================================
// D:\aruna\apps\api\src\sales\customers\dto\update-customer.dto.ts
//=================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateCustomerDto } from "./create-customer.dto";
import { IsUUID } from "class-validator";

export class UpdateCustomerDto extends PartialType(CreateCustomerDto) {
  @IsUUID()
  id: string;
}