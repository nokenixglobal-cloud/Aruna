//================================================================================================
// D:\aruna\apps\api\src\company\accounting\budget-allocations\entities\budget-allocation.entity.ts
//================================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";

import { Budget } from "../../budgets/entities/budget.entity";
import { BudgetItem } from "../../budgets/entities/budget-item.entity";

@Entity({ schema: "finance", name: "budget_allocations" })
export class BudgetAllocation {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  budget_id: string;

  @Column({ type: "uuid", nullable: true })
  company_unit_uuid: string | null;

  @Column({ type: "varchar", length: 150 })
  name: string;

  @CreateDateColumn({ type: "timestamptz" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamptz", nullable: true })
  updated_at: Date;

  // ================= RELATION =================

  @ManyToOne(() => Budget, (budget) => budget.allocations, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "budget_id" })
  budget: Budget;

  @OneToMany(() => BudgetItem, (item) => item.allocation)
  items: BudgetItem[];
}