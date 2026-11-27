// ======================================================================
// apps/api/src/company/approval-config/entities/approval-config.entity.ts
// ======================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';


/**
 * Company Approval Configuration
 *
 * Tabel:
 * companies.approval_config
 *
 * Konsep:
 *
 * SYSTEM
 *   company_id = NULL
 *   support_approval = true
 *
 * COMPANY
 *   company_id = UUID
 *   need_approval = true / false
 *
 * System menentukan:
 *   "Menu ini mendukung approval atau tidak."
 *
 * Company menentukan:
 *   "Kami menggunakan approval pada menu ini atau tidak."
 *
 * Siapa yang melakukan approval dan urutannya
 * disimpan pada:
 *
 * companies.approval_workflows
 *
 * Tidak ada approval_level di entity ini.
 */
@Entity({
  schema: 'companies',
  name: 'approval_config',
})
@Unique([
  'companyId',
  'menuId',
])
export class ApprovalConfig {

  // ==============================================================
  // PRIMARY KEY
  // ==============================================================

  @PrimaryGeneratedColumn('uuid')
  id: string;


  // ==============================================================
  // COMPANY
  //
  // NULL
  //   = SYSTEM / GLOBAL CONFIGURATION
  //
  // UUID
  //   = COMPANY CONFIGURATION
  // ==============================================================

  @Column({
    name: 'company_id',
    type: 'uuid',
    nullable: true,
  })
  companyId: string | null;


  // ==============================================================
  // MENU
  // ==============================================================

  @Column({
    name: 'menu_id',
    type: 'uuid',
  })
  menuId: string;


  // ==============================================================
  // NEED APPROVAL
  //
  // Khusus konfigurasi COMPANY.
  //
  // true
  //   = company menggunakan approval
  //
  // false
  //   = company tidak menggunakan approval
  //
  // SYSTEM tidak menggunakan field ini sebagai
  // penentu capability.
  // ==============================================================

  @Column({
    name: 'need_approval',
    type: 'boolean',
    default: false,
  })
  needApproval: boolean;


  // ==============================================================
  // WORKFLOW MODE
  //
  // SEQ
  //   = approval berdasarkan urutan step
  //
  // PAR
  //   = approval dapat berjalan paralel
  //
  // Siapa approver-nya dan urutan step-nya
  // ditentukan di companies.approval_workflows.
  // ==============================================================

  @Column({
    name: 'workflow_mode',
    type: 'varchar',
    length: 10,
    default: 'SEQ',
  })
  workflowMode: string;


  // ==============================================================
  // SYSTEM APPROVAL CAPABILITY
  //
  // true
  //   = menu secara global mendukung approval
  //
  // false
  //   = menu tidak menyediakan capability approval
  //
  // Untuk SYSTEM:
  //   company_id = NULL
  //
  // Untuk COMPANY:
  //   field ini tetap merepresentasikan capability
  //   yang berasal dari konfigurasi SYSTEM.
  // ==============================================================

  @Column({
    name: 'support_approval',
    type: 'boolean',
    default: false,
  })
  supportApproval: boolean;


  // ==============================================================
  // CREATED AT
  // ==============================================================

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
  })
  createdAt: Date;


  // ==============================================================
  // UPDATED AT
  // ==============================================================

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
  })
  updatedAt: Date;

}