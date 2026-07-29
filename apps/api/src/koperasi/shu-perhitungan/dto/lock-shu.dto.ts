//=====================================================
// D:\aruna\apps\api\src\koperasi\shu-perhitungan\dto\lock-shu.dto.ts
//=====================================================
import { IsUUID } from "class-validator";

export class LockShuDto {
  @IsUUID()
  shu_perhitungan_id: string;
}
