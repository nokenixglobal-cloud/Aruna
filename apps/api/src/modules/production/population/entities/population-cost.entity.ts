//======================================================================
// D:\aruna\apps\api\src\modules\production\population\entities\population-cost.entity.ts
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
  name: 'population_costs',
})
@Index(
  'idx_population_costs_batch',
  ['batch_id'],
)
export class PopulationCost {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  batch_id: string;

  @Column('uuid')
  unit_uuid: string;

  @Column({
    type: 'date',
  })
  cost_date: string;

  @Column({
    type: 'varchar',
    length: 50,
  })
  cost_type: string;
  // FEED / MEDICINE / LABOR / ELECTRICITY / OTHER

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
  })
  amount: number;

  @Column({
    type: 'text',
    nullable: true,
  })
  notes?: string;

  @CreateDateColumn()
  created_at: Date;
}