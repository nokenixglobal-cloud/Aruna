//==================================================================
// apps\api\src\productions\products\entities\product.entity.ts
//==================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Index,
  Check,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { ProductVariantEntity } from './product-variant.entity';
import { ProductUnitEntity } from '../../../master/master-product-units/entities/product-unit.entity';
import { ShowcaseEntity } from '../../../modules/inventory/showcases/entities/showcase.entity';

export type PriceMode = 'SINGLE' | 'VARIANT' | 'NONE';

export type DiscountType = 'none' | 'percent' | 'amount';

@Entity({
  name: 'products',
  schema: 'inventory',
})
@Check(`
  (
    ("tenant_id" IS NOT NULL AND "unit_uuid" IS NULL)
    OR
    ("tenant_id" IS NULL AND "unit_uuid" IS NOT NULL)
  )
`)
@Index(
  ['tenant_id', 'sku'],
  {
    unique: true,
    where: `"tenant_id" IS NOT NULL AND "sku" IS NOT NULL`,
  },
)
@Index(
  ['unit_uuid', 'sku'],
  {
    unique: true,
    where: `"unit_uuid" IS NOT NULL AND "sku" IS NOT NULL`,
  },
)
export class ProductEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /* ================= CONTEXT ================= */

  @Index()
  @Column('uuid', { nullable: true })
  tenant_id: string | null;

  @Index()
  @Column('uuid', { nullable: true })
  unit_uuid: string | null;

  /* ================= RELATION ================= */

  @Index()
  @Column('uuid', { nullable: true })
  base_unit_id: string | null;

  @ManyToOne(() => ProductUnitEntity, {
    nullable: true,
  })
  @JoinColumn({
    name: 'base_unit_id',
  })
  base_unit?: ProductUnitEntity;

  @Index()
  @Column('uuid')
  product_type_id: string;

  @Index()
  @Column('uuid', { nullable: true })
  product_category_id: string | null;

  @Index()
  @Column('uuid', { nullable: true })
  brand_id: string | null;

  @Index()
  @Column('uuid', { nullable: true })
  supplier_uuid: string | null;

  @Index()
  @Column('uuid', { nullable: true })
  showcase_id: string | null;

  @ManyToOne(() => ShowcaseEntity, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    name: 'showcase_id',
  })
  showcase?: ShowcaseEntity;

  /* ================= BASIC ================= */

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  sku: string | null;

  @Index()
  @Column({
    type: 'varchar',
    length: 255,
  })
  name: string;

  @Index()
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  slug: string | null;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  barcode: string | null;

  @Column({
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  short_description: string | null;

  @Column({
    type: 'text',
    nullable: true,
  })
  description: string | null;

  /* ================= PRICE MODE ================= */

  @Index()
  @Column({
    type: 'varchar',
    length: 20,
    default: 'SINGLE',
  })
  price_mode: PriceMode;

  /* ================= PRICE ================= */

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  price: number | null;

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  cost_price: number | null;

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  discount_price: number | null;

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  final_price: number | null;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'none',
  })
  discount_type: DiscountType;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  discount_start_at: Date | null;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  discount_end_at: Date | null;

  /* ================= STOCK ================= */

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  stock: number | null;

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  min_stock: number | null;

  @Column({
    type: 'boolean',
    default: false,
  })
  is_unlimited_stock: boolean;

  /* ================= STATUS ================= */

  @Index()
  @Column({
    type: 'boolean',
    default: true,
  })
  is_active: boolean;

  @Index()
  @Column({
    type: 'boolean',
    default: false,
  })
  is_published: boolean;

  @Column({
    type: 'boolean',
    default: false,
  })
  is_featured: boolean;

  @Column({
    type: 'int',
    default: 0,
  })
  sort_order: number;

  /* ================= MEDIA ================= */

  @Column({
    type: 'text',
    nullable: true,
  })
  image_url: string | null;

  @Column({
    type: 'jsonb',
    nullable: true,
    default: () => "'[]'",
  })
  gallery: any;

  @Column({
    type: 'text',
    nullable: true,
  })
  video_url: string | null;

  /* ================= SPEC ================= */

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  weight: number | null;

  @Column({
    type: 'jsonb',
    nullable: true,
    default: () => "'{}'",
  })
  dimension: any;

  @Column({
    type: 'jsonb',
    nullable: true,
    default: () => "'{}'",
  })
  attributes: any;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'baru',
  })
  condition: string;

  /* ================= VARIANTS ================= */

  @OneToMany(
    () => ProductVariantEntity,
    (variant) => variant.product,
    {
      cascade: true,
    },
  )
  variants: ProductVariantEntity[];

  /* ================= TIMESTAMP ================= */

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at: Date | null;
}