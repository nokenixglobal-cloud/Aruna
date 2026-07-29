//==================================================================================
// D:\aruna\apps\api\src\company\accounting\liabilities\entities\liability.entity.ts
//==================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({ schema: "finance", name: "liabilities" })
export class Liability {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  company_id: string;

  @Column("uuid")
  tenant_id: string;

  @Column()
  category: string;

  @Column()
  creditor_name: string;

  @Column({ type: "date" })
  transaction_date: Date;

  @Column({ type: "date", nullable: true })
  due_date?: Date;

  @Column({ type: "numeric" })
  principal_amount: number;

  @Column({ type: "numeric" })
  outstanding_amount: number;

  @Column({ type: "uuid", nullable: true })
  cash_account_id?: string;

  @Column({ type: "jsonb", nullable: true })
  loan_detail?: any;

  @Column({ default: "ACTIVE" })
  status: string;

  @Column({ nullable: true })
  description?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
