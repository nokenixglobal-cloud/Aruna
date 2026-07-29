//======================================================================
// D:\aruna\apps\api\src\modules\production\population\entities\population-daily-log.entity.ts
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
  name: 'population_daily_logs',
})
@Index(
  'uq_population_daily_logs_batch_date',
  ['batch_id', 'log_date'],
  { unique: true },
)
export class PopulationDailyLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  batch_id: string;

  @Column('uuid')
  unit_uuid: string;

  @Column({
    type: 'date',
  })
  log_date: string;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
    nullable: true,
  })
  alive_qty?: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
    default: 0,
  })
  dead_qty: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
    default: 0,
  })
  culled_qty: number;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  avg_weight_kg?: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
    nullable: true,
  })
  feed_kg?: number;

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
    nullable: true,
  })
  water_liter?: number;

  @Column({
    type: 'text',
    nullable: true,
  })
  notes?: string;

  @CreateDateColumn()
  created_at: Date;
}