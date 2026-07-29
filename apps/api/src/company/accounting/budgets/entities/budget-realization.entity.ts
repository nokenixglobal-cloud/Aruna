//=======================================================================================
// D:\aruna\apps\api\src\company\accounting\budgets\entities\budget-realization.entity.ts
//=======================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from "typeorm";

import { BudgetItem } from "./budget-item.entity";

@Entity({ schema: "finance", name: "budget_realizations" })
@Index(["budgetItemId"])
@Index(["expenseRecordId"])
export class BudgetRealization {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "budget_item_id", type: "uuid" })
  budgetItemId: string;

  @Column({ name: "expense_record_id", type: "uuid" })
  expenseRecordId: string;

  @Column({
    name: "amount",
    type: "numeric",
    precision: 18,
    scale: 2,
  })
  amount: number;

  @CreateDateColumn({
    name: "created_at",
    type: "timestamptz",
  })
  createdAt: Date;

  // 🔗 RELASI KE BUDGET ITEM
  @ManyToOne(() => BudgetItem, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "budget_item_id" })
  budgetItem: BudgetItem;
}