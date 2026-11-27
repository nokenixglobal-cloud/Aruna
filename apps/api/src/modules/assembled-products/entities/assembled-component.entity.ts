//========================================================================================
// apps\api\src\modules\assembled-products\entities\assembled-component.entity.ts
//========================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { AssembledProductEntity } from './assembled-product.entity';

@Entity({
  name: 'product_assembled_components',
  schema: 'inventory',
})
export class AssembledComponentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /* ================= RELATION ================= */

  @Index()
  @Column('uuid')
  assembled_product_id: string;

  @ManyToOne(
    () => AssembledProductEntity,
    (assembled) => assembled.id,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({
    name: 'assembled_product_id',
  })
  assembled_product: AssembledProductEntity;

  /* ================= PRODUCT ================= */

  @Index()
  @Column('uuid', {
    nullable: true,
  })
  product_id: string | null;

  @Index()
  @Column('uuid', {
    nullable: true,
  })
  variant_id: string | null;

  /* ================= CONTEXT ================= */

  @Index()
  @Column('uuid', {
    nullable: true,
  })
  tenant_id: string | null;

  @Index()
  @Column('uuid', {
    nullable: true,
  })
  unit_uuid: string | null;

  /* ================= BASIC ================= */

  @Column({
    type: 'varchar',
    length: 255,
  })
  name: string;

  /* ================= QUANTITY ================= */

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 4,
    default: 1,
  })
  quantity: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 4,
    default: 1,
  })
  coefficient: number;

  /* ================= COST ================= */

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  cost_per_unit: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  unit_price: number;

  /* ================= UNIT ================= */

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  unit_name: string | null;

  /* ================= TIMESTAMP ================= */

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}