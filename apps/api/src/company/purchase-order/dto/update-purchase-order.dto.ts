//======================================================================
// apps/api/src/company/purchase-order/dto/update-purchase-order.dto.ts
//======================================================================

import { PartialType } from "@nestjs/mapped-types";
import { IsUUID } from "class-validator";

import { CreatePurchaseOrderDto } from "./create-purchase-order.dto";

export class UpdatePurchaseOrderDto extends PartialType(
  CreatePurchaseOrderDto,
) {
  @IsUUID()
  purchase_order_uuid: string;
}