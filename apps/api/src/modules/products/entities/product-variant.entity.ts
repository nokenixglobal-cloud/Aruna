//=========================================================================
// D:\aruna\apps\api\src\modules\products\entities\product-variant.etity.ts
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

@Entity({ name: 'product_variants', schema: 'inventory' })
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
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'product_id' })
  product: ProductEntity;

  /* ================= BASIC ================= */

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 100, nullable: true })
  sku: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  barcode: string | null;

  /* ================= UNIT & CONVERSION ================= */

  @Index()
  @Column({ type: 'uuid', nullable: true })
  unit_uuid: string | null;

  @Column({ type: 'numeric', precision: 10, scale: 2, default: 1 })
  multiplier: number;

  /* ================= PRICE & STOCK ================= */

  @Column({ type: 'numeric', precision: 15, scale: 2, nullable: true })
  price: number | null;

  @Column({ type: 'int', default: 0 })
  stock: number;

  stocks?: {
    warehouse_id: string;
    warehouse_name: string;
    qty: number;
  }[];  
  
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
  @Column({ type: 'varchar', length: 50, nullable: true })
  variant_kind: string | null; // warna | ukuran | dimensi

  @Column({ type: 'jsonb', nullable: true })
  attributes: any;

  @Index()
  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  /* ================= TIMESTAMP ================= */

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
