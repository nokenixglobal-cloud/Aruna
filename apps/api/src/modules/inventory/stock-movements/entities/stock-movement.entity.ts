//================================================================================
// apps/api/src/modules/inventory/stock-movements/entities/stock-movement.entity.ts
//================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

import { MovementDirection } from '../../../inventory/inventory/enums/movement-direction.enum';

@Entity({
  name: 'stock_movements',
  schema: 'inventory',
})
export class StockMovement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  //=======================================================================
  // OWNERSHIP
  //=======================================================================

  @Column({
    type: 'uuid',
    nullable: true,
  })
  tenant_id: string | null;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  unit_uuid: string | null;

  //=======================================================================
  // INVENTORY REFERENCE
  //=======================================================================

  @Column({
    type: 'uuid',
  })
  product_id: string;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  variant_id: string | null;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  warehouse_id: string | null;

  //=======================================================================
  // MOVEMENT
  //=======================================================================

  @Column({
    type: 'varchar',
    length: 20,
    nullable: false,
  })
  movement_type: string;

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 3,
    nullable: false,
  })
  quantity: number;

  @Column({
    type: 'enum',
    enum: MovementDirection,
    enumName: 'movement_direction_enum',
  })
  movement_direction: MovementDirection;

  @Column({
    type: 'varchar',
    length: 100,
  })
  movement_reason: string;

  //=======================================================================
  // STOCK SNAPSHOT
  //=======================================================================

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 3,
    default: 0,
  })
  qty_before: number;

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 3,
    default: 0,
  })
  qty_after: number;

  //=======================================================================
  // COST
  //=======================================================================

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  cost_price: number | null;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    nullable: true,
  })
  cost_per_unit: number | null;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    nullable: true,
  })
  total_cost: number | null;

  //=======================================================================
  // REFERENCE
  //=======================================================================

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  source: string | null;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  reference_id: string | null;

  @Column({
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  reference_type: string | null;

  @Column({
    type: 'text',
    nullable: true,
  })
  notes: string | null;

  //=======================================================================
  // AUDIT
  //=======================================================================

  @Column({
    type: 'uuid',
    nullable: true,
  })
  created_by: string | null;

  @Column({
    type: 'boolean',
    default: true,
  })
  is_active: boolean;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  movement_date: Date;

  @CreateDateColumn({
    type: 'timestamp',
  })
  created_at: Date;
}