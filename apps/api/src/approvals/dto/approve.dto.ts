//=================================================
// src/approvals/dto/approve.dto.ts
//=================================================
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export enum ApprovalEntityType {
  MANPOWER = 'manpower',
  JABATAN = 'jabatan',
  ANGGOTA_MUTASI = 'anggota_mutasi', 
  STRUKTUR_POSISI = 'struktur_posisi',
  EMPLOYEE_REQUEST = 'employee_request',
}

export class ApproveDto {
  @IsEnum(ApprovalEntityType)
  entity_type: ApprovalEntityType;

  @IsUUID()
  entity_id: string;

  @IsOptional()
  @IsString()
  note?: string;
}
