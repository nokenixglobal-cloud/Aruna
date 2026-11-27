//======================================================================
// apps/api/src/modules/inventory/order/entities/order.entity.ts
//======================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';

import { OrderItem } from './order-item.entity';

@Entity({
  name: 'orders',
  schema: 'inventory',
})
@Index('idx_orders_tenant_id', ['tenant_id'])
@Index('idx_orders_unit_uuid', ['unit_uuid'])
@Index('idx_orders_customer_user_id', ['customer_user_id'])
export class Order {
  //====================================================================
  // PRIMARY KEY
  //====================================================================

  @PrimaryGeneratedColumn('uuid')
  id: string;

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

  @Column({
    type: 'uuid',
    nullable: true,
  })
  customer_user_id: string | null;

  //====================================================================
  // COMPANY
  //====================================================================

  @Column({
    type: 'uuid',
    nullable: true,
  })
  company_id: string | null;

  //====================================================================
  // ORDER
  //====================================================================

  @Column({
    type: 'varchar',
    length: 50,
  })
  order_number: string;

  @Column({
    type: 'timestamp',
    default: () => 'now()',
  })
  order_date: Date;

  @Column({
    type: 'varchar',
    length: 30,
    default: 'draft',
  })
  status: string;

  //====================================================================
  // AMOUNT
  //====================================================================

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  total_amount: number;

  @Column({ type: 'numeric', precision: 18, scale: 2, default: 0 })
  marketplace_fee_amount: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  dp_amount: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  tax_amount: number;

  @Column({
    type: 'numeric',
    precision: 18,
    scale: 2,
    default: 0,
  })
  service_amount: number;

  //====================================================================
  // CUSTOMER
  //====================================================================

  @Column({
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  customer_name: string | null;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  customer_phone: string | null;

  @Column({
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  customer_email: string | null;

  @Column({
    type: 'text',
    nullable: true,
  })
  customer_address: string | null;

  //====================================================================
  // PIC
  //====================================================================

  @Column({
    type: 'uuid',
    nullable: true,
  })
  pic_id: string | null;

  @Column({
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  pic_name: string | null;

  @Column({
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  pic_phone: string | null;

  //====================================================================
  // PICKUP
  //====================================================================

  @Column({
    type: 'date',
    nullable: true,
  })
  pickup_date: Date | null;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  pickup_time: string | null;

  //====================================================================
  // NOTES
  //====================================================================

  @Column({
    type: 'text',
    nullable: true,
  })
  notes: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  shipping_method: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  shipping_courier: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  shipping_service: string | null;

  @Column({ type: 'numeric', precision: 18, scale: 2, nullable: true })
  shipping_cost: number | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  shipping_tracking_number: string | null;

  @Column({ type: 'varchar', length: 30, default: 'UNSELECTED' })
  shipping_status: string;

  //====================================================================
  // STATUS
  //====================================================================

  @Column({
    type: 'varchar',
    length: 30,
    default: 'UNPAID',
  })
  payment_status: string;

  @Column({
    type: 'varchar',
    length: 30,
    default: 'QUEUE',
  })
  production_status: string;

  //====================================================================
  // AUDIT
  //====================================================================

  @CreateDateColumn({
    type: 'timestamp',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp',
  })
  updated_at: Date;

  //====================================================================
  // RELATION
  //====================================================================

  @OneToMany(
    () => OrderItem,
    (item) => item.order,
    {
      cascade: false,
    },
  )
  items: OrderItem[];
}
