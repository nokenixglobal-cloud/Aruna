//======================================================================
// D:\aruna\apps\api\src\modules\production\population\entities\population-movement.entity.ts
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
  name: 'population_movements',
})
@Index(
  'idx_population_movements_batch',
  ['batch_id'],
)
export class PopulationMovement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  batch_id: string;

  @Column('uuid')
  unit_uuid: string;

  @Column({
    type: 'date',
  })
  movement_date: string;

  @Column({
    type: 'varchar',
    length: 30,
  })
  movement_type: string;
  // IN / OUT / DEATH / TRANSFER / ADJUSTMENT / HARVEST

  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
  })
  qty: number;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  avg_weight_kg?: number;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  from_warehouse_id?: string;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  to_warehouse_id?: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  reference_no?: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  notes?: string;

  @CreateDateColumn()
  created_at: Date;
}