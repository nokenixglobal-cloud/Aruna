//==============================================================================================
// D:\aruna\apps\api\src\marketplace\product-configuration\dto\save-product-configuration.dto.ts
//==============================================================================================

import {
  IsUUID,
  IsArray,
  ArrayNotEmpty,
  IsOptional,
} from "class-validator";

export class SaveProductConfigurationDto {
  // ================= SCOPE =================
  // Marketplace Seller
  @IsOptional()
  @IsUUID("4")
  tenant_id?: string;

  // Premium (Company / Unit)
  @IsOptional()
  @IsUUID("4")
  unit_uuid?: string;

  // ================= DATA =================
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID("4", { each: true })
  product_type_ids!: string[];

  // ⬇️ BOLEH KOSONG / TIDAK DIKIRIM
  @IsOptional()
  @IsArray()
  @IsUUID("4", { each: true })
  category_ids?: string[];
}
