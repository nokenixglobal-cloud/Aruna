//================================================================================
// D:\aruna\apps\api\src\marketplace\product-types\entities\product-type.entity.ts
//================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity({ name: 'product_types', schema: 'inventory' })
export class ProductTypeEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // 🔥 RELATION (WAJIB)
  @Column({ type: 'uuid' })
  product_category_id: string;

  @Column({ nullable: true })
  code: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ default: true })
  is_active: boolean;

  // 🔥 OWNERSHIP (SAMAKAN DENGAN UNITS & CATEGORIES)
  @Column({ type: 'text', default: 'system' })
  scope: string;

  @Column({ type: 'uuid', nullable: true })
  unit_uuid?: string | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn({ nullable: true })
  deleted_at: Date;
}