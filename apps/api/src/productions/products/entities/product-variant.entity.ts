//=========================================================================
// apps\api\src\productions\products\entities\product-variant.entity.ts
//=========================================================================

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

import { ProductEntity } from './product.entity';
import { ShowcaseEntity } from '../../../modules/inventory/showcases/entities/showcase.entity';

@Entity({
  name: 'product_variants',
  schema: 'inventory',
})
@Index(['product_id', 'sku'], { unique: true })
export class ProductVariantEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /* ================= RELATION ================= */

  @Index()
  @Column('uuid')
  product_id: string;

  @ManyToOne(
    () => ProductEntity,
    (product) => product.variants,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({
    name: 'product_id',
  })
  product: ProductEntity;

  /* ================= SCOPE ================= */

  @Index()
  @Column({
    type: 'uuid',
    nullable: true,
  })
  tenant_id: string | null;

  @Index()
  @Column({
    type: 'uuid',
    nullable: true,
  })
  unit_uuid: string | null;

  /* ================= INVENTORY LOCATION ================= */

  @Index()
  @Column({
    type: 'uuid',
    nullable: true,
  })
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

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  name: string | null;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  barcode: string | null;

  /* ================= PRICE & STOCK ================= */

  /**
   * Harga jual legacy / fallback.
   *
   * Harga per satuan utama disimpan di:
   * inventory.product_unit_prices.price
   */
  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  price: number | null;

  @Column({ type: 'numeric', precision: 15, scale: 2, nullable: true })
  discount_price: number | null;

  @Column({ type: 'timestamptz', nullable: true })
  discount_start_at: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  discount_end_at: Date | null;

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
    default: 0,
  })
  stock: number;

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
    default: 0,
  })
  min_stock: number;
  /**
   * Read-only.
   * Harga modal berasal dari:
   * inventory.product_unit_prices.cost_price
   */
  cost_price?: number | null;

  /**
   * Read-only.
   * Base unit berasal dari:
   * inventory.products.base_unit_id
   */
  base_unit_id?: string | null;

  /**
   * Stock per warehouse.
   * Read-only / computed property.
   */
  stocks?: {
    warehouse_id: string;
    warehouse_name: string;
    qty: number;
  }[];

  /* ================= VARIANT UNITS ================= */

  /**
   * Read-only response property.
   *
   * Data berasal dari:
   * inventory.product_unit_prices
   * WHERE variant_id = this.id
   */
  units?: {
    unit_id: string;
    name: string;
    symbol?: string;
    conversion?: number;
    price: number;
    cost_price: number;
    barcode?: string;
    is_base: boolean;
  }[];

  /* ================= META ================= */

  @Index()
  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  variant_kind: string | null;

  @Column({
    type: 'jsonb',
    nullable: true,
  })
  attributes: any;

  @Index()
  @Column({
    type: 'boolean',
    default: true,
  })
  is_active: boolean;

  /* ================= TIMESTAMP ================= */

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
