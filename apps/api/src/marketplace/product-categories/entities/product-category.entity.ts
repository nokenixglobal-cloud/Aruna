//=========================================================================================
// D:\aruna\apps\api\src\marketplace\product-categories\entities\product-category.entity.ts
// FINAL VERSION - SAFE MULTI UNIT + UNIQUE CONSISTENT
//=========================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Index,
} from 'typeorm';

@Index(
  "uq_category_name_scope_unit",
  ["name", "scope", "unit_uuid"],
  { unique: true }
)

@Index(
  "uq_category_code_scope_unit",
  ["code", "scope", "unit_uuid"],
  { unique: true }
)

@Entity({ name: 'product_categories', schema: 'inventory' })
export class ProductCategoryEntity {

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  code: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ default: true })
  is_active: boolean;

  // 🔥 OWNERSHIP (SYSTEM / UNIT)
  @Column({ type: 'text', default: 'system' })
  scope: 'system' | 'unit';

  @Column({ type: 'uuid', nullable: true })
  unit_uuid: string | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn({ nullable: true })
  deleted_at: Date;
}