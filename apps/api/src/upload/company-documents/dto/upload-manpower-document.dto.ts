//===========================================================================
// D:\aruna\apps\api\src\upload\company-documents\dto\upload-manpower-document.dto.ts
//===========================================================================

import { IsUUID } from 'class-validator';

export class UploadManpowerDocumentDto {
  @IsUUID()
  manpower_id: string;
}
