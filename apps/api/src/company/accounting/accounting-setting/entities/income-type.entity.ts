//===========================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\entities\income-type.entity.ts
//===========================================================================================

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

import { IncomeCategory } from "./income-category.entity";

@Entity({ schema: "finance", name: "income_types" })
@Index(["companyId"])
@Index(["categoryId"])
@Index(["companyId", "categoryId"]) // optimasi filter & join
export class IncomeType {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "company_id", type: "uuid" })
  companyId: string;

  @Column({ name: "category_id", type: "uuid" })
  categoryId: string;

  @Column({ type: "varchar", length: 150 })
  name: string;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ name: "is_active", type: "boolean", default: true })
  isActive: boolean;

  @ManyToOne(() => IncomeCategory, (c) => c.types, {
    onDelete: "CASCADE",
    nullable: false,
  })
  @JoinColumn({ name: "category_id" })
  category: IncomeCategory;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;
}