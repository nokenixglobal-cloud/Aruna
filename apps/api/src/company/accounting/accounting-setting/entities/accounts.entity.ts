//========================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\entities\accounts.entity.ts
//========================================================================================

import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity({ schema: "finance", name: "cash_accounts" })
export class Account {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "company_id", type: "uuid" })
  companyId: string;

  @Column({ name: "account_name", type: "varchar", length: 150 })
  accountName: string;

  @Column({ name: "account_type", type: "varchar", length: 30 })
  accountType: string;

  @Column({ name: "bank_name", type: "varchar", length: 100, nullable: true })
  bankName?: string;

  @Column({ name: "account_number", type: "varchar", length: 50, nullable: true })
  accountNumber?: string;

  @Column({ name: "account_code", type: "varchar", length: 50 })
  accountCode: string;

  @Column({ name: "account_holder_name", type: "varchar", length: 150, nullable: true })
  accountHolderName?: string;

  @Column({ name: "description", type: "text", nullable: true })
  description?: string;

  @Column({ name: "is_active", type: "boolean", default: true })
  isActive: boolean;

  @Column({ name: "bank_logo", type: "varchar", length: 200, nullable: true })
  bankLogo?: string;
}