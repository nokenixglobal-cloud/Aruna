//=================================================================================
// D:\aruna\apps\api\src\company-hrd\employee-requests\dto\update-request-status.dto.ts
//=================================================================================

import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdateRequestStatusDto {
  @IsEnum(['PENDING', 'APPROVED', 'REJECTED'])
  status: 'PENDING' | 'APPROVED' | 'REJECTED';

  @IsOptional()
  @IsString()
  rejected_reason?: string;
}