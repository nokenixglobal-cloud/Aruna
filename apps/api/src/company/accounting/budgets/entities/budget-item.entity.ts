//================================================================================
// D:\aruna\apps\api\src\company\accounting\budgets\entities\budget-item.entity.ts
//================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";

import { ExpenseCategory } from "../../accounting-setting/entities/expense-category.entity";
import { ExpenseType } from "../../accounting-setting/entities/expense-type.entity";
import { BudgetAllocation } from "../../budget-allocations/entities//budget-allocation.entity";
import { Budget } from "./budget.entity"; // 🔥 TAMBAHAN

@Entity({ schema: "finance", name: "budget_items" })
export class BudgetItem {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  // ================= FK =================
  @Column({ name: "budget_id", type: "uuid" })
  budgetId: string;

  @Column({ name: "allocation_id", type: "uuid", nullable: true })
  allocationId?: string;

  @Column({ name: "expense_category_id", type: "uuid" })
  expenseCategoryId: string;

  @Column({ name: "expense_type_id", type: "uuid", nullable: true })
  expenseTypeId?: string | null;

  // ================= DATA =================
  @Column({ type: "numeric" })
  budget_amount: number;

  @Column({ type: "varchar", nullable: true })
  expense_type_name?: string;

  @Column({ type: "text", nullable: true })
  note?: string;

  // ================= RELATIONS =================

  // 🔗 RELASI KE BUDGET (INI YANG MENGHIDUPKAN items DI FE)
  @ManyToOne(() => Budget, (budget) => budget.items, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "budget_id" })
  budget: Budget;

  @ManyToOne(() => BudgetAllocation, (alloc) => alloc.items, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "allocation_id" })
  allocation?: BudgetAllocation;

  @ManyToOne(() => ExpenseCategory, { eager: false })
  @JoinColumn({ name: "expense_category_id" })
  expenseCategory: ExpenseCategory;

  @ManyToOne(() => ExpenseType, { eager: false, nullable: true })
  @JoinColumn({ name: "expense_type_id" })
  expenseType?: ExpenseType;
}
