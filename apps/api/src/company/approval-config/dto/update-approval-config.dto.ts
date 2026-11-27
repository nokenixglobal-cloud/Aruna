// ======================================================================
// apps/api/src/company/approval-config/dto/update-approval-config.dto.ts
// ======================================================================

import {
  IsUUID,
  IsBoolean,
  IsOptional,
  IsIn,
  IsInt,
  Min,
  ValidateNested,
  ValidateIf,
} from 'class-validator';

import {
  Type,
} from 'class-transformer';


// ======================================================================
// WORKFLOW STEP DTO
// ======================================================================

export class ApprovalWorkflowStepDto {

  // ========================================================
  // ROLE COMPANY
  //
  // Wajib berasal dari:
  // core.company_roles
  // ========================================================

  @IsUUID()
  role_id: string;


  // ========================================================
  // URUTAN STEP
  //
  // SEQ:
  // 1 → 2 → 3
  //
  // PAR:
  // dapat memiliki beberapa role
  // pada urutan yang sama.
  // ========================================================

  @IsInt()
  @Min(1)
  step_order: number;

}


// ======================================================================
// UPDATE COMPANY APPROVAL CONFIG
// ======================================================================

export class UpdateApprovalConfigDto {

  // ========================================================
  // MENU / MODULE
  // ========================================================

  @IsUUID()
  menu_id: string;


  // ========================================================
  // COMPANY USES APPROVAL
  //
  // true
  //   = approval aktif
  //
  // false
  //   = approval tidak digunakan
  // ========================================================

  @IsBoolean()
  need_approval: boolean;


  // ========================================================
  // WORKFLOW MODE
  //
  // SEQ
  //   = berdasarkan urutan step
  //
  // PAR
  //   = role dapat berjalan paralel
  // ========================================================

  @IsOptional()
  @IsIn([
    'SEQ',
    'PAR',
  ])
  workflow_mode?: string;


  // ========================================================
  // WORKFLOW STEPS
  //
  // Setiap role harus merupakan:
  //
  // core.company_roles
  //
  // milik company yang sedang dikonfigurasi.
  //
  // Jika need_approval = false,
  // steps boleh kosong.
  // ========================================================

  @ValidateIf(
    (dto: UpdateApprovalConfigDto) =>
      dto.need_approval === true,
  )
  @ValidateNested({
    each: true,
  })
  @Type(() => ApprovalWorkflowStepDto)
  workflow_steps?: ApprovalWorkflowStepDto[];

}
