//======================================================================
//
// apps/api/src/company/accounting/cash-accounts/entities/cash-account.entity.ts
//
//======================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from "typeorm";

@Entity({
  schema: "finance",
  name: "cash_accounts",
})
export class CashAccountEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  // ================= DATA =================

  @Column({
    type: "text",
  })
  account_type: string;

  @Column({
    type: "text",
    nullable: true,
  })
  bank_name?: string;

  @Column({
    name: "account_number",
    type: "text",
    nullable: true,
  })
  account_number?: string | null;

  @Column({
    type: "text",
  })
  account_name: string;

  @Column({
    type: "varchar",
    length: 50,
    nullable: true,
  })
  account_code?: string;

  @Column({
    type: "varchar",
    length: 150,
    nullable: true,
  })
  account_holder_name?: string;

  @Column({
    type: "text",
    nullable: true,
  })
  description?: string;

  @Column({
    type: "varchar",
    length: 200,
    nullable: true,
  })
  bank_logo?: string;

  @Column({
    type: "boolean",
    default: true,
  })
  is_active: boolean;

  // ================= COMPANY SCOPE =================

  @Column({
    type: "uuid",
    nullable: true,
  })
  company_id?: string | null;
  // ================= TENANT SCOPE =================
  @Column({
    type: "uuid",
    nullable: true,
  })
  tenant_id?: string | null;  
  // ================= TIMESTAMP =================

  @CreateDateColumn({
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP",
  })
  created_at: Date;
}

