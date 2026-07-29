//==============================================================
// D:\aruna\apps\api\src\company-hrd\absensi\dto\check-in.dto.ts
//==============================================================

import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CheckInDto {
  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;

  @IsOptional()
  @IsString()
  foto_selfie?: string;

  @IsOptional()
  @IsString()
  user_agent?: string;
}