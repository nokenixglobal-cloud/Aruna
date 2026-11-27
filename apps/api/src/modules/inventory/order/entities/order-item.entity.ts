//======================================================================
// apps/api/src/modules/inventory/order/entities/order-item.entity.ts
//======================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  OneToOne,
  Index,
} from 'typeorm';

import { Order } from './order.entity';
import { OrderItemAssembledSpec } from './order-item-assembled-spec.entity';

@Entity({
  name: 'order_items',
  schema: 'inventory',
})
@Index('idx_order_items_order_id', ['order_id'])
@Index('idx_order_items_tenant_id', ['tenant_id'])
@Index('idx_order_items_unit_uuid', ['unit_uuid'])
@Index('idx_order_items_variant_id', ['variant_id'])
export class OrderItem {
  //====================================================================
  // PRIMARY KEY
  //====================================================================

  @PrimaryGeneratedColumn('uuid')
  id: string;

  //====================================================================
  // ORDER REFERENCE
  //====================================================================

  @Column({
    type: 'uuid',
  })
  order_id: string;

  @ManyToOne(
    () => Order,
    (order) => order.items,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({
    name: 'order_id',
    referencedColumnName: 'id',
  })
  order: Order;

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

  //====================================================================
  // PRODUCT
  //====================================================================

  @Column({
    type: 'varchar',
    length: 20,
  })
  product_type: string;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  product_id: string | null;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  variant_id: string | null;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  assembled_id: string | null;

  @Column({
    type: 'varchar',
    length: 255,
  })
  name: string;

  //====================================================================
  // PRICE
  //====================================================================

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 2,
    default: 1,
  })
  quantity: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  base_price: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  total_price: number;

  //====================================================================
  // META
  //====================================================================

  @Column({
    type: 'jsonb',
    default: () => "'{}'::jsonb",
  })
  meta_json: Record<string, any>;

  //====================================================================
  // PRODUCTION
  //====================================================================

  @Column({
    type: 'varchar',
    length: 30,
    default: 'pending',
  })
  production_status: string;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  production_started_at: Date | null;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  production_finished_at: Date | null;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  production_pic: string | null;

  //====================================================================
  // QUALITY CONTROL
  //====================================================================

  @Column({
    type: 'varchar',
    length: 20,
    default: 'pending',
  })
  qc_status: string;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  qc_checked_at: Date | null;

  //====================================================================
  // PACKING
  //====================================================================

  @Column({
    type: 'varchar',
    length: 20,
    default: 'pending',
  })
  packing_status: string;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  packed_at: Date | null;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  delivered_at: Date | null;

  //====================================================================
  // PRODUCTION DEADLINE
  //====================================================================

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  production_deadline: Date | null;

  @Column({
    type: 'text',
    nullable: true,
  })
  production_notes: string | null;

  @Column({
    type: 'varchar',
    length: 20,
    default: 'normal',
  })
  priority_level: string;

  //====================================================================
  // AUDIT
  //====================================================================

  @Column({
    type: 'timestamp',
    default: () => 'now()',
  })
  updated_at: Date;

  @Column({
    type: 'timestamp',
    default: () => 'now()',
  })
  created_at: Date;

  //====================================================================
  // ASSEMBLED SPEC
  //====================================================================

  @OneToOne(
    () => OrderItemAssembledSpec,
    (spec) => spec.order_item,
    {
      cascade: false,
    },
  )
  assembled_spec: OrderItemAssembledSpec;
}