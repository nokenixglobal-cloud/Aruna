//=============================================================================
// D:\aruna\apps\api\src\modules\inventory\product-outflow-reasons\dto\update-outflow-reason.dto.ts
//=============================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateOutflowReasonDto } from "./create-outflow-reason.dto";

export class UpdateOutflowReasonDto extends PartialType(
  CreateOutflowReasonDto
) {}