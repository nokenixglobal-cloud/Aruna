//========================================================================================
// D:\aruna\apps\api\src\koperasi\simpanan-berjangka\dto\update-simpanan-berjangka.dto.ts
//========================================================================================

import { PartialType } from "@nestjs/mapped-types";
import { CreateSimpananBerjangkaDto } from "./create-simpanan-berjangka.dto";

export class UpdateSimpananBerjangkaDto extends PartialType(
  CreateSimpananBerjangkaDto
) {}
