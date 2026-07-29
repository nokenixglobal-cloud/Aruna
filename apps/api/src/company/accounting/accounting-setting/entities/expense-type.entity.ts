//============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\entities\expense-type.entity.ts
//============================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  Index,
} from "typeorm";

import { ExpenseCategory } from "./expense-category.entity";

@Entity({ schema: "finance", name: "expense_types" })
@Index(["companyId"])
@Index(["categoryId"])
@Index(["companyId", "categoryId"])
export class ExpenseType {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  // ================= COMPANY SCOPE =================
  @Column({ name: "company_id", type: "uuid" })
  companyId: string;

  // ================= RELATION KEY =================
  @Column({ name: "category_id", type: "uuid" })
  categoryId: string;

  // ================= DATA =================
  @Column({ type: "varchar", length: 150 })
  name: string;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ name: "is_active", type: "boolean", default: true })
  isActive: boolean;

  // ================= RELATION =================
  @ManyToOne(() => ExpenseCategory, (c) => c.types, {
    onDelete: "CASCADE",
    nullable: false,
  })
  @JoinColumn({ name: "category_id" })
  category: ExpenseCategory;

  // ================= TIMESTAMP =================
  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;
}