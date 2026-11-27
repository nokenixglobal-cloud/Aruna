//====================================================================================================
// apps\api\src\modules\assembled-products\entities\product-assembled-cost-snapshot.entity.ts
//====================================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Index,
  CreateDateColumn,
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

  /* ================= COST ================= */

  /**
   * Total biaya produksi.
   *
   * Material + overhead + labor.
   */
  @Column('decimal', {
    precision: 18,
    scale: 2,
    default: 0,
  })
  total_cost: number;

  /**
   * Margin dalam persen (%).
   */
  @Column('decimal', {
    precision: 5,
    scale: 2,
    default: 0,
  })
  margin_percent: number;

  /**
   * Harga jual hasil kalkulasi.
   */
  @Column('decimal', {
    precision: 18,
    scale: 2,
    default: 0,
  })
  estimated_price: number;

  /**
   * Biaya overhead.
   */
  @Column('decimal', {
    precision: 18,
    scale: 2,
    default: 0,
  })
  overhead_cost: number;

  /**
   * Biaya tenaga kerja.
   */
  @Column('decimal', {
    precision: 18,
    scale: 2,
    default: 0,
  })
  labor_cost: number;

  /**
   * Biaya profit.
   */
  @Column('decimal', {
    precision: 18,
    scale: 2,
    default: 0,
  })
  profit_cost: number;

  /* ================= CONTEXT ================= */

  /**
   * TENANT:
   *   tenant_id NOT NULL
   *   unit_uuid  NULL
   *
   * UNIT:
   *   tenant_id NULL
   *   unit_uuid NOT NULL
   */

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

  /* ================= TIMESTAMP ================= */

  @CreateDateColumn()
  created_at: Date;
}