//===========================================================================================
// D:\aruna\apps\api\src\marketplace\product-unit-configuration\dto\save-configuration.dto.ts
//===========================================================================================

import {
  IsArray,
  IsUUID,
  ArrayNotEmpty,
  ArrayUnique,
} from "class-validator";

export class SaveProductUnitConfigurationDto {

  @IsArray({ message: "unit_ids harus berupa array" })
  @ArrayNotEmpty({ message: "unit_ids minimal harus 1 item" })
  @ArrayUnique({ message: "unit_ids tidak boleh duplikat" })
  @IsUUID("4", { each: true, message: "Setiap unit_id harus UUID v4 valid" })
  unit_ids: string[];

}