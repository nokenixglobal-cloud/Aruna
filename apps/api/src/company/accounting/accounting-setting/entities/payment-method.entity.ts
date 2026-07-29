//==============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\entities\payment-method.entity.ts
//==============================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

@Entity({
  name: "payment_methods",
  schema: "finance",
})
@Index(["company_id"])
@Index(["company_id", "code"], { unique: true })
export class PaymentMethod {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  // ================= COMPANY SCOPE =================
  @Column({ type: "uuid" })
  company_id: string;

  // ================= DATA =================
  @Column({ type: "varchar", length: 100 })
  code: string;

  @Column({ type: "varchar", length: 150 })
  name: string;

  @Column({ type: "varchar", length: 50 })
  type: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  // ================= TIMESTAMP =================
  @CreateDateColumn({ type: "timestamp" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updated_at: Date;
}