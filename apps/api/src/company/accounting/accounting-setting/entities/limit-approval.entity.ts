//======================================================================================
// apps/api/src/company/accounting/accounting-setting/entities/limit-approval.entity.ts
//======================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

@Entity({
  name: "limit_approvals",
  schema: "finance",
})
@Index(["company_id"])
@Index("uq_finance_limit_approvals_company_role", ["company_id", "role_id"], {
  unique: true,
})
export class LimitApproval {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  // ================= COMPANY SCOPE =================

  @Column({
    type: "uuid",
  })
  company_id: string;

  // ================= COMPANY ROLE =================

  @Column({
    type: "uuid",
  })
  role_id: string;

  // ================= DATA =================

  @Column({
    type: "numeric",
    precision: 18,
    scale: 2,
  })
  nominal: number;

  @Column({
    type: "text",
    nullable: true,
  })
  keterangan?: string;

  @Column({
    type: "boolean",
    default: true,
  })
  is_active: boolean;

  // ================= TIMESTAMP =================

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
