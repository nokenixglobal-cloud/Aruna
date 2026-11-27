// ==========================================================
// apps/api/src/system/approval-config/entities/approval-config.entity.ts
// ==========================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({
  schema: 'companies',
  name: 'approval_config',
})
export class ApprovalConfig {

  // ========================================================
  // PRIMARY KEY
  // ========================================================

  @PrimaryGeneratedColumn('uuid')
  id: string;


  // ========================================================
  // COMPANY
  //
  // NULL = SYSTEM / GLOBAL CONFIGURATION
  // UUID = COMPANY CONFIGURATION
  // ========================================================

  @Column({
    type: 'uuid',
    nullable: true,
  })
  company_id: string | null;


  // ========================================================
  // MENU
  // ========================================================

  @Column({
    type: 'uuid',
  })
  menu_id: string;


  // ========================================================
  // SUPPORT APPROVAL
  //
  // true  = menu secara global mendukung approval
  // false = menu tidak menyediakan approval
  // ========================================================

  @Column({
    type: 'boolean',
    default: false,
  })
  support_approval: boolean;


  // ========================================================
  // WORKFLOW MODE
  //
  // SEQ = sequential
  // ALL = semua approver dalam workflow harus approve
  //
  // Urutan approval TIDAK disimpan di sini.
  // Urutan ditentukan oleh:
  //
  // companies.approval_workflows.step_order
  // ========================================================

  @Column({
    type: 'varchar',
    length: 10,
    default: 'SEQ',
  })
  workflow_mode: string;


  // ========================================================
  // LEGACY / COMPATIBILITY
  //
  // Tidak menentukan penggunaan approval company.
  // ========================================================

  @Column({
    type: 'boolean',
    default: false,
  })
  need_approval: boolean;


  // ========================================================
  // TIMESTAMP
  // ========================================================

  @CreateDateColumn({
    type: 'timestamp',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp',
  })
  updated_at: Date;
}