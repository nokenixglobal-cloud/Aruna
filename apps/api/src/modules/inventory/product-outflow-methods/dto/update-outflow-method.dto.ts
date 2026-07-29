//=============================================================================
// D:\aruna\apps\api\src\modules\inventory\product-outflow-methods\dto\update-outflow-method.dto.ts
//=============================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateOutflowMethodDto } from "./create-outflow-method.dto";

export class UpdateOutflowMethodDto extends PartialType(
  CreateOutflowMethodDto
) {}