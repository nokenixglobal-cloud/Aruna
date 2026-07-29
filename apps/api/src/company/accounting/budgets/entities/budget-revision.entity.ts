//===================================================================================
// D:\aruna\apps\api\src\company\accounting\budgets\entities\budget-revision.entity.ts
//===================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";

import { Budget } from "./budget.entity";

@Entity({ schema: "finance", name: "budget_revisions" })
export class BudgetRevision {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  // 🔗 RELASI KE BUDGET
  @ManyToOne(() => Budget, { eager: false })
  @JoinColumn({ name: "budget_id" })
  budget: Budget;

  @Column({ name: "budget_id", type: "uuid" })
  budgetId: string;

  @Column({ name: "revision_no", type: "int" })
  revisionNo: number;

  @Column({ name: "previous_total", type: "numeric", nullable: true })
  previousTotal?: number;

  @Column({ name: "new_total", type: "numeric", nullable: true })
  newTotal?: number;

  @Column({ type: "text", nullable: true })
  reason?: string;

  @Column({ name: "revised_by", type: "uuid", nullable: true })
  revisedBy?: string;

  @CreateDateColumn({ name: "revised_at" })
  revisedAt: Date;
}