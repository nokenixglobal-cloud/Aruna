//=====================================================
// D:\aruna\apps\api\src\koperasi\shu-perhitungan\dto\generate-shu.dto.ts
//=====================================================

import { IsUUID, IsNumber, Min } from "class-validator";

export class GenerateShuDto {
  @IsUUID()
  shu_pengaturan_id: string;

  @IsNumber()
  @Min(0)
  total_shu: number;
}
