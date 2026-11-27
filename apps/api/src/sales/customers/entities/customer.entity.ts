//===================================================================
// apps\api\src\sales\customers\entities\customer.entity.ts
//===================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

import { CustomerType } from "../../customer-types/entities/customer-type.entity";


@Entity({
  name: "customers",
  schema: "sales",
})
export class Customer {
  @PrimaryGeneratedColumn("uuid")
  id: string;


  /* =====================================================
     OWNERSHIP / RELATION
  ===================================================== */

  /*
   * TENANT CUSTOMER:
   *   tenant_id = UUID
   *   company_id = NULL
   *   unit_uuid = NULL
   *
   * COMPANY / UNIT CUSTOMER:
   *   tenant_id = NULL
   *   company_id = UUID
   *   unit_uuid = UUID
   */

  @Column({
    type: "uuid",
    nullable: true,
  })
  tenant_id?: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  company_id?: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  unit_uuid?: string | null;


  /* =====================================================
     USER / CUSTOMER TYPE / ANGGOTA
  ===================================================== */

  @Column({
    type: "uuid",
    nullable: true,
  })
  user_id?: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  customer_type_id?: string | null;

  @ManyToOne(
    () => CustomerType,
    {
      nullable: true,
    },
  )
  @JoinColumn({
    name: "customer_type_id",
  })
  customer_type?: CustomerType;

  @Column({
    type: "uuid",
    nullable: true,
  })
  anggota_id?: string | null;


  /* =====================================================
     BASIC IDENTITY
  ===================================================== */

  @Column({
    type: "text",
    nullable: true,
  })
  code?: string | null;

  @Column({
    type: "varchar",
    length: 150,
  })
  name: string;

  @Column({
    type: "varchar",
    length: 150,
    nullable: true,
  })
  legal_name?: string | null;

  /*
   * Database: NOT NULL
   */
  @Column({
    type: "varchar",
    length: 20,
  })
  phone: string;

  @Column({
    type: "text",
    nullable: true,
  })
  email?: string | null;

  @Column({
    type: "text",
    nullable: true,
  })
  address?: string | null;


  /* =====================================================
     LEGALITAS
  ===================================================== */

  @Column({
    type: "varchar",
    length: 30,
    nullable: true,
  })
  npwp?: string | null;

  @Column({
    type: "varchar",
    length: 30,
    nullable: true,
  })
  nib?: string | null;


  /* =====================================================
     CUSTOMER PROFILE
  ===================================================== */

  @Column({
    type: "varchar",
    length: 50,
    nullable: true,
  })
  customer_category?: string | null;

  @Column({
    type: "varchar",
    length: 100,
    nullable: true,
  })
  customer_group?: string | null;

  @Column({
    type: "date",
    nullable: true,
  })
  birth_date?: Date | null;

  @Column({
    type: "date",
    nullable: true,
  })
  established_date?: Date | null;

  @Column({
    type: "varchar",
    length: 20,
    nullable: true,
  })
  gender?: string | null;

  @Column({
    type: "boolean",
    default: false,
  })
  is_company?: boolean;


  /* =====================================================
     PIC
  ===================================================== */

  @Column({
    type: "varchar",
    length: 150,
    nullable: true,
  })
  pic_name?: string | null;

  @Column({
    type: "varchar",
    length: 20,
    nullable: true,
  })
  pic_phone?: string | null;


  /* =====================================================
     BANK
  ===================================================== */

  @Column({
    type: "varchar",
    length: 100,
    nullable: true,
  })
  bank_name?: string | null;

  @Column({
    type: "varchar",
    length: 50,
    nullable: true,
  })
  bank_account?: string | null;

  @Column({
    type: "varchar",
    length: 150,
    nullable: true,
  })
  bank_account_name?: string | null;


  /* =====================================================
     BUSINESS
  ===================================================== */

  @Column({
    type: "jsonb",
    nullable: true,
  })
  tags?: string[] | null;

  @Column({
    type: "text",
    nullable: true,
  })
  notes?: string | null;

  @Column({
    type: "numeric",
    precision: 18,
    scale: 2,
    default: 0,
  })
  credit_limit?: number;

  @Column({
    type: "integer",
    default: 0,
  })
  payment_term?: number;

  @Column({
    type: "numeric",
    precision: 5,
    scale: 2,
    default: 0,
  })
  default_discount?: number;

  @Column({
    type: "numeric",
    precision: 18,
    scale: 2,
    default: 0,
  })
  total_transaction?: number;

  @Column({
    type: "integer",
    default: 0,
  })
  loyalty_point?: number;

  @Column({
    type: "timestamp",
    nullable: true,
  })
  last_transaction_date?: Date | null;


  /* =====================================================
     DOCUMENT
  ===================================================== */

  @Column({
    type: "jsonb",
    nullable: true,
    default: () => "'[]'::jsonb",
  })
  document_urls?: string[] | null;


  /* =====================================================
     STATUS / SOURCE
  ===================================================== */

  @Column({
    type: "boolean",
    default: true,
  })
  is_active?: boolean;

  @Column({
    type: "boolean",
    default: false,
  })
  is_default?: boolean;

  @Column({
    type: "varchar",
    length: 30,
    nullable: true,
    default: "manual",
  })
  source?: string | null;


  /* =====================================================
     SOFT DELETE
  ===================================================== */

  @Column({
    type: "timestamp",
    nullable: true,
  })
  deleted_at?: Date | null;


  /* =====================================================
     TIMESTAMP
  ===================================================== */

  @CreateDateColumn({
    type: "timestamp",
  })
  created_at: Date;

  @UpdateDateColumn({
    type: "timestamp",
  })
  updated_at: Date;
}

