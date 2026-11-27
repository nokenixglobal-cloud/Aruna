// ==========================================================
// apps/api/src/system/approval-config/dto/update-approval-config.dto.ts
// ==========================================================

import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
} from 'class-validator';


export class UpdateApprovalConfigDto {

  // ========================================================
  // MENU
  //
  // Optional karena menu_id biasanya dikirim
  // melalui URL parameter.
  // ========================================================

  @IsOptional()
  @IsString()
  menu_id?: string;


  // ========================================================
  // SYSTEM APPROVAL CAPABILITY
  //
  // true  = menu mendukung approval
  // false = menu tidak mendukung approval
  //
  // Ini hanya menentukan capability GLOBAL.
  // ========================================================

  @IsBoolean()
  support_approval: boolean;


  // ========================================================
  // WORKFLOW MODE
  //
  // SEQ = sequential
  // ALL = seluruh approver pada workflow harus approve
  //
  // Urutan approval tidak disimpan di sini.
  // Urutan ditentukan oleh:
  //
  // companies.approval_workflows.step_order
  // ========================================================

  @IsOptional()
  @IsString()
  @IsIn([
    'SEQ',
    'ALL',
  ])
  workflow_mode?: string;
}