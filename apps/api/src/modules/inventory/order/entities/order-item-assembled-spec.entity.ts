//======================================================================
// apps/api/src/modules/inventory/order/entities/order-item-assembled-spec.entity.ts
//======================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import { OrderItem } from './order-item.entity';

@Entity({
  name: 'order_item_assembled_specs',
  schema: 'inventory',
})
@Index(
  'idx_order_item_specs_order_item_id',
  ['order_item_id'],
)
@Index(
  'idx_order_item_specs_tenant_id',
  ['tenant_id'],
)
@Index(
  'idx_order_item_specs_unit_uuid',
  ['unit_uuid'],
)
export class OrderItemAssembledSpec {
  //====================================================================
  // PRIMARY KEY
  //====================================================================

  @PrimaryGeneratedColumn('uuid')
  id: string;

  //====================================================================
  // ORDER ITEM REFERENCE
  //====================================================================

  @Column({
    type: 'uuid',
  })
  order_item_id: string;

  @OneToOne(
    () => OrderItem,
    (item) => item.assembled_spec,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({
    name: 'order_item_id',
    referencedColumnName: 'id',
  })
  order_item: OrderItem;

  //====================================================================
  // ASSEMBLED MATERIALS
  //====================================================================

  @Column({
    type: 'jsonb',
  })
  materials: Record<string, any> | any[];

  //====================================================================
  // COST / PRICE
  //====================================================================

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  overhead: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  labor: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  profit: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  subtotal_material: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  total_price: number;

  //====================================================================
  // OWNERSHIP
  //====================================================================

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
}