//==================================================================
// apps\api\src\company\company-supplier\entities\supplier.entity.ts
//==================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Check,
} from "typeorm";

@Entity({
  name: "suppliers",
  schema: "companies",
})
@Check(
  "suppliers_owner_check",
  `
    (
      company_id IS NOT NULL
      AND tenant_id IS NULL
    )
    OR
    (
      company_id IS NULL
      AND tenant_id IS NOT NULL
    )
  `,
)
export class SupplierEntity {

  // ============================================================
  // PRIMARY KEY
  // ============================================================

  @PrimaryGeneratedColumn("uuid")
  supplier_uuid: string;

  // ============================================================
  // OWNERSHIP
  // ============================================================

  @Column("uuid", {
    nullable: true,
  })
  company_id: string | null;

  @Column("uuid", {
    nullable: true,
  })
  tenant_id: string | null;

  // ============================================================
  // BASIC INFORMATION
  // ============================================================

  @Column({
    length: 255,
  })
  name: string;

  @Column({
    length: 255,
    nullable: true,
  })
  legal_name?: string;

  @Column({
    length: 32,
    nullable: true,
  })
  npwp?: string;

  @Column({
    length: 32,
    nullable: true,
  })
  nib?: string;

  @Column({
    length: 50,
    nullable: true,
  })
  phone?: string;

  @Column({
    length: 150,
    nullable: true,
  })
  email?: string;

  @Column({
    type: "text",
    nullable: true,
  })
  address?: string;

  // ============================================================
  // PIC
  // ============================================================

  @Column({
    length: 255,
    nullable: true,
  })
  pic_name?: string;

  @Column({
    length: 50,
    nullable: true,
  })
  pic_phone?: string;

  // ============================================================
  // BANK
  // ============================================================

  @Column({
    length: 150,
    nullable: true,
  })
  bank_name?: string;

  @Column({
    length: 100,
    nullable: true,
  })
  bank_account?: string;

  @Column({
    length: 255,
    nullable: true,
  })
  bank_account_name?: string;

  // ============================================================
  // DOCUMENTS
  // ============================================================

  @Column({
    type: "jsonb",
    default: () => "'[]'::jsonb",
  })
  document_urls: string[];

  // ============================================================
  // STATUS
  // ============================================================

  @Column({
    default: true,
  })
  is_active?: boolean;

  // ============================================================
  // NOTES
  // ============================================================

  @Column({
    type: "text",
    nullable: true,
  })
  notes?: string;

  // ============================================================
  // TIMESTAMPS
  // ============================================================

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

