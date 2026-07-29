//================================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\entities\product-assembled-component.entity.ts
//================================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Index,
} from 'typeorm';

@Entity({
  name: 'product_assembled_components',
  schema: 'inventory',
})
export class ProductAssembledComponentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /* ================= RELATION ================= */

  @Index()
  @Column('uuid')
  assembled_product_id: string;

  /* ================= DATA ================= */

  @Column('uuid')
  product_id: string;

  @Column('uuid', { nullable: true })
  variant_id: string | null;

  @Column('decimal', { precision: 18, scale: 4, default: 0 })
  coefficient: number;

  @Column({ type: 'varchar', length: 50 })
  unit_name: string;

  @Column('decimal', { precision: 18, scale: 2, default: 0 })
  unit_price: number;
}