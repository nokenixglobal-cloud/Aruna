//====================================================================
// D:\aruna\apps\api\src\modules\inventory\entities\order-item.entity.ts
//====================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";

import { Order } from "./order.entity";

@Entity({ name: "order_items", schema: "inventory" })
export class OrderItem {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  order_id: string;

  @Column({ type: "uuid", nullable: true })
  product_id: string;

  @Column({ type: "varchar", length: 255 })
  name: string;

  @Column({ type: "numeric", precision: 18, scale: 2 })
  price: number;

  @Column({ type: "numeric", precision: 18, scale: 2 })
  qty: number;

  @Column({ type: "jsonb", nullable: true })
  meta: any;

  // 🔥 RELATION
  @ManyToOne(() => Order, (order) => order.items, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "order_id" })
  order: Order;
}