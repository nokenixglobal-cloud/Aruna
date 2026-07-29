//=============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\dto\update-payment-method.dto.ts
//=============================================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreatePaymentMethodDto } from "./create-payment-method.dto";

export class UpdatePaymentMethodDto extends PartialType(
  CreatePaymentMethodDto,
) {}
