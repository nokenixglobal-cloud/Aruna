//==================================================================================
// D:\aruna\apps\api\src\marketplace\product-classes\dto\update-product-class.dto.ts
//==================================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateProductClassDto } from "./create-product-class.dto";

export class UpdateProductClassDto extends PartialType(
  CreateProductClassDto
) {}
