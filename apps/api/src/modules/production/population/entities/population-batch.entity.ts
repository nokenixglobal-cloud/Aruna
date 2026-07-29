//======================================================================
// D:\aruna\apps\api\src\modules\production\population\entities\population-batch.entity.ts
// SEMPURNAKAN FULL
//======================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Index,
} from 'typeorm';

@Entity({
  schema: 'production',
  name: 'population_batches',
})
@Index(
  'uq_population_batches_unit_code',
  ['unit_uuid', 'batch_code'],
  { unique: true },
)
export class PopulationBatch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  unit_uuid: string;

  @Column({
    type: 'varchar',
    length: 100,
  })
  batch_code: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  batch_name?: string;

  //====================================================
  // MASTER RELATION
  //====================================================

  @Column({
    type: 'uuid',
    nullable: true,
  })
  animal_category_id?: string;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  animal_type_id?: string;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  source_type_id?: string;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  supplier_uuid?: string;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  warehouse_id?: string;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  product_unit_id?: string;

  //====================================================
  // TANGGAL
  //====================================================

  @Column({
    type: 'date',
  })
  entry_date: string;

  //====================================================
  // QTY
  //====================================================

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
    default: 0,
  })
  start_qty: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
    default: 0,
  })
  current_qty: number;

  //====================================================
  // ANALISA
  //====================================================

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    default: 0,
  })
  avg_age_days: number;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    default: 0,
  })
  avg_weight_kg: number;

  //====================================================
  // BIAYA
  //====================================================

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  purchase_total: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  transport_total: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  other_cost_total: number;

  //====================================================
  // STATUS
  //====================================================

  @Column({
    type: 'varchar',
    length: 30,
    default: 'ACTIVE',
  })
  status: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  notes?: string;

  //====================================================
  // MEDIA
  //====================================================

  @Column({
    type: 'text',
    nullable: true,
  })
  document_url?: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  image_url?: string;

  @Column({
    type: 'jsonb',
    default: () => "'[]'::jsonb",
  })
  gallery: string[];

  @Column({
    type: 'text',
    nullable: true,
  })
  video_url?: string;

  //====================================================
  // AUDIT
  //====================================================

  @CreateDateColumn({
    type: 'timestamp',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp',
  })
  updated_at: Date;

  @DeleteDateColumn({
    type: 'timestamp',
    nullable: true,
  })
  deleted_at?: Date;
}