//===============================================================================================
// D:\aruna\apps\api\src\company\accounting\accounting-setting\entities\income-category.entity.ts
//===============================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from "typeorm";

import { IncomeType } from "./income-type.entity";

@Entity({ schema: "finance", name: "income_categories" })
@Index(["companyId"])
@Index(["companyId", "name"], { unique: true })
@Index(["companyId", "id"]) // optimasi lookup & join
export class IncomeCategory {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "company_id", type: "uuid" })
  companyId: string;

  @Column({ type: "varchar", length: 150 })
  name: string;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ name: "is_active", type: "boolean", default: true })
  isActive: boolean;

  @OneToMany(() => IncomeType, (type) => type.category, {
    cascade: false,
  })
  types: IncomeType[];

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;
}