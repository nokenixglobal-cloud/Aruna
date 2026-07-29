//===================================================================
// D:\aruna\apps\api\src\sales\customers\entities\customer.entity.ts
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

@Entity({ name: "customers", schema: "sales" })
export class Customer {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  /* ================= RELATION ================= */
  @Column({ type: "uuid" })
  unit_uuid: string;

  @Column({ type: "uuid", nullable: true })
  customer_type_id?: string;

  @ManyToOne(() => CustomerType, { nullable: true })
  @JoinColumn({ name: "customer_type_id" })
  customer_type?: CustomerType;

	@Column({ type: "uuid", nullable: true })
	anggota_id?: string;

	@Column({ type: "text", nullable: true })
	source?: string;

	@Column({ type: "uuid", nullable: true })
	company_id?: string;  

  /* ================= BASIC ================= */
  @Column({ type: "text", nullable: true })
  code?: string;

  @Column({ type: "text" })
  name: string;

  @Column({ type: "text", nullable: true })
  phone?: string;

  @Column({ type: "text", nullable: true })
  email?: string;

  @Column({ type: "text", nullable: true })
  address?: string;

  /* ================= BUSINESS ================= */
  @Column({ type: "jsonb", nullable: true })
  tags?: string[];

  @Column({ type: "text", nullable: true })
  notes?: string;

  @Column({ type: "numeric", precision: 18, scale: 2, default: 0 })
  credit_limit?: number;

  @Column({ type: "integer", default: 0 })
  payment_term?: number;

  @Column({ type: "numeric", precision: 18, scale: 2, default: 0 })
  total_transaction?: number;

  @Column({ type: "integer", default: 0 })
  loyalty_point?: number;

  @Column({ type: "timestamp", nullable: true })
  last_transaction_date?: Date;

  /* ================= STATUS ================= */
  @Column({ type: "boolean", default: true })
  is_active?: boolean;

  @Column({ type: "boolean", default: false })
  is_default?: boolean;

  /* ================= TIMESTAMP ================= */
  @CreateDateColumn({ type: "timestamp" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updated_at: Date;
}