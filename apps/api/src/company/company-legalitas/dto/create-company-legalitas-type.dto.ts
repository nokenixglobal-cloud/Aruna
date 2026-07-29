//=========================================================================================
// D:\aruna\apps\api\src\company\company-legalitas\dto\create-company-legalitas-type.dto.ts
//=========================================================================================

import { IsString, IsOptional } from 'class-validator';

export class CreateCompanyLegalitasTypeDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  description?: string;
}