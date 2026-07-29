//======================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\entities\assembled-product.entity.ts
//======================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Index,
} from 'typeorm';

import { ProductAssembledComponentEntity } from './product-assembled-component.entity';
import { ProductAssembledCostSnapshotEntity } from './product-assembled-cost-snapshot.entity';

@Entity({ name: 'products_assembled', schema: 'inventory' })
export class AssembledProductEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /* ================= CONTEXT ================= */

  @Index()
  @Column('uuid')
  tenant_id: string;

  /* ================= RELATION ================= */

  @Index()
  @Column('uuid')
  product_type_id: string;

  @Index()
  @Column('uuid', { nullable: true })
  product_category_id: string | null;

  @Index()
  @Column('uuid', { nullable: true })
  unit_uuid: string | null;

  /* ================= BASIC ================= */

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ nullable: true })
  slug?: string;  

  @Column({ type: 'varchar', length: 30, default: 'custom' })
  production_type: 'custom' | 'semi_custom' | 'mass_production';

  @Column({ type: 'varchar', length: 100, nullable: true })
  sku: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  barcode: string | null;

  @Column({ type: 'uuid', nullable: true })
  product_unit_id: string;

  @Column({ type: 'uuid', nullable: true })
  pricing_unit_id: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  short_description: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  /* ================= STATUS ================= */

  @Index()
  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Index()
  @Column({ type: 'boolean', default: false })
  is_published: boolean;

  /* ================= MEDIA ================= */

  @Column({ type: 'text', nullable: true })
  image_url: string | null;

  @Column({ type: 'jsonb', nullable: true })
  gallery: any;

  /* ================= RELATION DATA (MANUAL LOAD) ================= */

  // 🔥 tidak pakai decorator → hanya untuk response mapping
  materials?: ProductAssembledComponentEntity[];

  costing?: ProductAssembledCostSnapshotEntity;

  /* ================= TIMESTAMP ================= */

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at: Date | null;
}