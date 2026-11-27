//=======================================================================================
// apps\api\src\company\accounting\expense-records\entities\expense-record.entity.ts
//=======================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

@Entity({
  schema: "finance",
  name: "expense_records",
})
@Index(["companyId", "paymentMethodCode"])
export class ExpenseRecord {

  /* =========================================================
     PRIMARY KEY
  ========================================================= */

  @PrimaryGeneratedColumn("uuid")
  id: string;


  /* =========================================================
     COMPANY & USER
  ========================================================= */

  @Index()
  @Column({
    name: "company_id",
    type: "uuid",
  })
  companyId: string;

  @Index()
  @Column({
    name: "user_id",
    type: "uuid",
    nullable: true,
  })
  userId?: string;


  /* =========================================================
     EXPENSE CLASSIFICATION
  ========================================================= */

  @Index()
  @Column({
    name: "expense_category_id",
    type: "uuid",
  })
  expenseCategoryId: string;

  @Index()
  @Column({
    name: "expense_type_id",
    type: "uuid",
    nullable: true,
  })
  expenseTypeId?: string | null;

  @Column({
    name: "budget_item_id",
    type: "uuid",
    nullable: true,
  })
  budgetItemId?: string | null;


  /* =========================================================
     PAYMENT
  ========================================================= */

  @Index()
  @Column({
    name: "cash_account_id",
    type: "uuid",
    nullable: true,
  })
  cashAccountId?: string | null;

  @Column({
    name: "payment_method_code",
    type: "varchar",
    length: 50,
    nullable: true,
  })
  paymentMethodCode?: string | null;


  /* =========================================================
     TRANSACTION
  ========================================================= */

  @Index()
  @Column({
    name: "date",
    type: "date",
  })
  date: string;

  @Column({
    name: "reference_no",
    type: "varchar",
    length: 100,
    nullable: true,
  })
  referenceNo?: string | null;

  @Column({
    name: "amount",
    type: "numeric",
    precision: 18,
    scale: 2,
  })
  amount: number;

  @Column({
    name: "description",
    type: "text",
    nullable: true,
  })
  description?: string | null;

  @Column({
    name: "approval_status",
    type: "varchar",
    length: 20,
    default: "approved",
  })
  approvalStatus: "pending" | "approved" | "rejected";


  /* =========================================================
     STATUS
  ========================================================= */

  @Column({
    name: "is_active",
    type: "boolean",
    default: true,
  })
  isActive: boolean;


  /* =========================================================
     TIMESTAMPS
  ========================================================= */

  @CreateDateColumn({
    name: "created_at",
    type: "timestamp without time zone",
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: "updated_at",
    type: "timestamp without time zone",
  })
  updatedAt: Date;
}
