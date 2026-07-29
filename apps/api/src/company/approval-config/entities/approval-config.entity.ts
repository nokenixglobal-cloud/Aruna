// ======================================================================
// D:\aruna\apps\api\src\company\approval-config\entities\approval-config.entity.ts
// ======================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from "typeorm";

@Entity({ schema: "companies", name: "approval_config" })
@Unique(["companyId", "menuId"])
export class ApprovalConfig {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "company_id", type: "uuid" })
  companyId: string;

  @Column({ name: "menu_id", type: "uuid" })
  menuId: string;

  @Column({ name: "need_approval", type: "boolean", default: false })
  needApproval: boolean;

  @Column({ name: "approval_level", type: "int", default: 0 })
  approvalLevel: number;

  @Column({ name: "workflow_mode", type: "varchar", length: 10, default: "SEQ" })
  workflowMode: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;

}