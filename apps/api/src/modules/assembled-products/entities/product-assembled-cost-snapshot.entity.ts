//====================================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\entities\product-assembled-cost-snapshot.entity.ts
//====================================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Index,
} from 'typeorm';

@Entity({
  name: 'product_assembled_cost_snapshots',
  schema: 'inventory',
})
export class ProductAssembledCostSnapshotEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /* ================= RELATION ================= */

  @Index()
  @Column('uuid')
  assembled_product_id: string;

  /* ================= COST (FIXED) ================= */

  // ✅ Total biaya produksi (material + overhead + labor)
  @Column('decimal', { precision: 18, scale: 2, default: 0 })
  total_cost: number;

  // ✅ Margin dalam persen (%)
  @Column('decimal', { precision: 5, scale: 2, default: 0 })
  margin_percent: number;

  // ✅ Harga jual hasil kalkulasi
  @Column('decimal', { precision: 18, scale: 2, default: 0 })
  estimated_price: number;

  /* ================= OPTIONAL META ================= */

  @Index()
  @Column('uuid', { nullable: true })
  tenant_id?: string;

  @Index()
  @Column('uuid', { nullable: true })
  unit_uuid?: string;
}