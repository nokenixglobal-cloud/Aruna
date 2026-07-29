//======================================================================
// D:\aruna\apps\api\src\modules\production\population\entities\population-harvest.entity.ts
//======================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity({
  schema: 'production',
  name: 'population_harvests',
})
@Index(
  'idx_population_harvests_batch',
  ['batch_id'],
)
export class PopulationHarvest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  batch_id: string;

  @Column('uuid')
  unit_uuid: string;

  @Column({
    type: 'date',
  })
  harvest_date: string;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
  })
  qty: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
    nullable: true,
  })
  total_weight_kg?: number;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  avg_weight_kg?: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    nullable: true,
  })
  price_total?: number;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  buyer_name?: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  notes?: string;

  @CreateDateColumn()
  created_at: Date;
}