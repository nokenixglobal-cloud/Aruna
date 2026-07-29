//=========================================================
// D:\aruna\apps\api\src\koperasi\rat\dto\rat-voting.dto.ts
//=========================================================

import { IsIn, IsUUID } from "class-validator";

export class VoteDto {
  @IsUUID()
  rat_keputusan_id: string;

  @IsIn(["setuju", "tidak_setuju", "abstain"])
  pilihan: "setuju" | "tidak_setuju" | "abstain";
}