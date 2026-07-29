//============================================================================================
// D:\aruna\apps\api\src\company\company-documents\format-documents\dto\assign-format.dto.ts
//============================================================================================

import { IsUUID } from "class-validator";

export class AssignFormatDto {
  @IsUUID()
  company_id: string;

  @IsUUID()
  template_id: string;
}