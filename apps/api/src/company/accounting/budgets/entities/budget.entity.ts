//===========================================================================
// D:\aruna\apps\api\src\company\accounting\budgets\entities\budget.entity.ts
//===========================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  OneToMany,
  JoinColumn,
  ManyToOne,
} from "typeorm";

import { BudgetItem } from "./budget-item.entity";
import { BudgetRevision } from "./budget-revision.entity";
import { BudgetAllocation } from "../../budget-allocations/entities/budget-allocation.entity";
import { AccountingPeriod } from "../../../../settings/system/entities/accounting-period.entity";

@Entity({ schema: "finance", name: "budgets" })
export class Budget {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  // 🔒 MULTI COMPANY
  @Column({ name: "company_id", type: "uuid" })
  companyId: string;

  // 🔗 RELASI KE ACCOUNTING PERIOD
  @ManyToOne(() => AccountingPeriod, { eager: false })
  @JoinColumn({ name: "accounting_period_id" })
  accountingPeriod: AccountingPeriod;

  @Column({ name: "accounting_period_id", type: "uuid" })
  accountingPeriodId: string;

  @Column()
  period_year: number;

  @Column()
  period_month: number;

  @Column({ nullable: true })
  name?: string;

  @Column({ default: "draft" })
  status: string;

  @Column({ type: "numeric", default: 0 })
  total_budget: number;

  // =========================================================
  // 🔥 SISTEM REVISI ANGGARAN (VERSI HISTORI)
  // =========================================================

  // Budget induk (jika ini revisi)
  @Column({ name: "parent_budget_id", type: "uuid", nullable: true })
  parentBudgetId: string | null;

  // Nomor revisi
  @Column({ name: "revision_no", type: "int", default: 0 })
  revisionNo: number;

  // Penanda revisi
  @Column({ name: "is_revision", type: "boolean", default: false })
  isRevision: boolean;
  

  // =========================================================

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @OneToMany(() => BudgetAllocation, (alloc) => alloc.budget, {
    cascade: false,
  })
  allocations: BudgetAllocation[];
    
  // 🔗 RELASI KE ITEMS
  @OneToMany(() => BudgetItem, (item) => item.budget, {
    cascade: false,
  })
  items: BudgetItem[];

  @OneToMany(() => BudgetRevision, (rev) => rev.budget)
  revisions: BudgetRevision[];
}