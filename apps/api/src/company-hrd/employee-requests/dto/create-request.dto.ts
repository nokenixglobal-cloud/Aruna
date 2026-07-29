//=================================================================================
// D:\aruna\apps\api\src\company-hrd\employee-requests\dto\create-request.dto.ts
//=================================================================================

import {
  IsEnum,
  IsDateString,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

export enum RequestType {
  OVERTIME = 'OVERTIME',
  IZIN = 'IZIN',
  CUTI = 'CUTI',
}

export class CreateRequestDto {

  // ================= TYPE =================
  @IsEnum(RequestType, {
    message: 'request_type harus OVERTIME, IZIN, atau CUTI',
  })
  request_type: RequestType;


  // ================= TANGGAL =================
  @IsDateString({}, {
    message: 'request_date harus format ISO date (YYYY-MM-DD)',
  })
  request_date: string;


  // ================= ALASAN =================
  @IsOptional()
  @IsString({
    message: 'reason harus berupa string',
  })
  reason?: string;


  // ================= OVERTIME START =================
  @ValidateIf((o) => o.request_type === RequestType.OVERTIME)
  @IsDateString({}, {
    message: 'overtime_start wajib diisi untuk lembur dan harus ISO date string',
  })
  overtime_start?: string;


  // ================= OVERTIME END =================
  @ValidateIf((o) => o.request_type === RequestType.OVERTIME)
  @IsDateString({}, {
    message: 'overtime_end wajib diisi untuk lembur dan harus ISO date string',
  })
  overtime_end?: string;
}