//====================================================================================
// apps\api\src\company\accounting\fund-requests\entities\fund-request.entity.ts
//====================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";

import { Budget } from "../../budgets/entities/budget.entity";
import { BudgetItem } from "../../budgets/entities/budget-item.entity";
import { ExpenseRecord } from "../../expense-records/entities/expense-record.entity";

/* =========================================================
   ENTITY
========================================================= */

@Entity({
  schema: "finance",
  name: "fund_requests",
})
@Index(["companyId"])
@Index(["budgetId"])
@Index(["budgetItemId"])
@Index(["status"])
@Index(["requestedBy"])
export class FundRequest {
  /* =======================================================
     PRIMARY KEY
  ======================================================= */

  @PrimaryGeneratedColumn("uuid")
  id: string;

  /* =======================================================
     COMPANY
  ======================================================= */

  @Column({
    name: "company_id",
    type: "uuid",
  })
  companyId: string;

  /* =======================================================
     BUDGET CONTEXT
  ======================================================= */

  @Column({
    name: "budget_id",
    type: "uuid",
  })
  budgetId: string;

  @ManyToOne(() => Budget, {
    onDelete: "RESTRICT",
  })
  @JoinColumn({
    name: "budget_id",
  })
  budget: Budget;

  /* =======================================================
     BUDGET ITEM
  ======================================================= */

  @Column({
    name: "budget_item_id",
    type: "uuid",
  })
  budgetItemId: string;

  @ManyToOne(() => BudgetItem, {
    onDelete: "RESTRICT",
  })
  @JoinColumn({
    name: "budget_item_id",
  })
  budgetItem: BudgetItem;

  /* =======================================================
     REQUESTER
  ======================================================= */

  @Column({
    name: "requested_by",
    type: "uuid",
  })
  requestedBy: string;

  /* =======================================================
     REQUEST INFORMATION
  ======================================================= */

  @Column({
    name: "amount",
    type: "numeric",
    precision: 18,
    scale: 2,
  })
  amount: number;

  @Column({ name: "request_number", type: "varchar", length: 40, nullable: true })
  requestNumber?: string | null;

  @Column({ name: "tax_type_id", type: "uuid", nullable: true })
  taxTypeId?: string | null;

  @Column({ name: "tax_rate", type: "numeric", precision: 8, scale: 4, default: 0 })
  taxRate: number;

  @Column({ name: "tax_amount", type: "numeric", precision: 18, scale: 2, default: 0 })
  taxAmount: number;

  @Column({
    name: "needed_date",
    type: "date",
  })
  neededDate: string;

  @Column({
    name: "description",
    type: "text",
    nullable: true,
  })
  description?: string | null;

  @Column({
    name: "invoice_number",
    type: "varchar",
    length: 100,
    nullable: true,
  })
  invoiceNumber?: string | null;

  /* =======================================================
     RECEIVER
  ======================================================= */

  @Column({
    name: "receiver_name",
    type: "varchar",
    length: 150,
  })
  receiverName: string;

  @Column({
    name: "receiver_phone",
    type: "varchar",
    length: 50,
    nullable: true,
  })
  receiverPhone?: string | null;

  /* =======================================================
     PAYMENT
  ======================================================= */

  @Column({
    name: "payment_method",
    type: "varchar",
    length: 30,
    default: "transfer",
  })
  paymentMethod: string;

  @Column({
    name: "bank_name",
    type: "varchar",
    length: 100,
    nullable: true,
  })
  bankName?: string | null;

  @Column({
    name: "bank_account",
    type: "varchar",
    length: 100,
    nullable: true,
  })
  bankAccount?: string | null;

  @Column({
    name: "bank_account_name",
    type: "varchar",
    length: 150,
    nullable: true,
  })
  bankAccountName?: string | null;

  /* =======================================================
     ATTACHMENT
  ======================================================= */

  @Column({
    name: "attachment",
    type: "text",
    nullable: true,
  })
  attachment?: string | null;

  /* =======================================================
     STATUS
  ======================================================= */

  @Column({
    name: "status",
    type: "varchar",
    length: 30,
    default: "pending",
  })
  status: string;

  /* =======================================================
     APPROVAL
  ======================================================= */

  @Column({
    name: "approved_by",
    type: "uuid",
    nullable: true,
  })
  approvedBy?: string | null;

  @Column({
    name: "approved_at",
    type: "timestamptz",
    nullable: true,
  })
  approvedAt?: Date | null;

  @Column({
    name: "rejected_by",
    type: "uuid",
    nullable: true,
  })
  rejectedBy?: string | null;

  @Column({
    name: "rejected_at",
    type: "timestamptz",
    nullable: true,
  })
  rejectedAt?: Date | null;

  @Column({
    name: "rejection_reason",
    type: "text",
    nullable: true,
  })
  rejectionReason?: string | null;

  /* =======================================================
     EXPENSE RECORD
     
     Setelah Fund Request benar-benar dibayarkan/
     direalisasikan, request dapat dikaitkan dengan
     ExpenseRecord untuk mencegah commitment dihitung
     dua kali.
  ======================================================= */

  @Column({
    name: "expense_record_id",
    type: "uuid",
    nullable: true,
  })
  expenseRecordId?: string | null;

  @ManyToOne(() => ExpenseRecord, {
    nullable: true,
    onDelete: "SET NULL",
  })
  @JoinColumn({
    name: "expense_record_id",
  })
  expenseRecord?: ExpenseRecord | null;

  /* =======================================================
     TIMESTAMPS
  ======================================================= */

  @CreateDateColumn({
    name: "created_at",
    type: "timestamptz",
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: "updated_at",
    type: "timestamptz",
  })
  updatedAt: Date;
}
