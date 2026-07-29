//====================================================================
// D:\aruna\apps\api\src\modules\inventory\entities\order.entity.ts
//====================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm";

import { OrderItem } from "./order-item.entity";

@Entity({ name: "orders", schema: "inventory" })
export class Order {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  tenant_id: string;

  @Column({ type: "uuid", nullable: true })
  company_id: string;

  @Column({ type: "uuid", nullable: true })
  unit_uuid: string;

  @Column({ type: "varchar", length: 50 })
  order_number: string;

  @Column({ type: "timestamp", default: () => "now()" })
  order_date: Date;

  @Column({ type: "varchar", length: 30, default: "draft" })
  status: string;

  @Column({ type: "numeric", precision: 18, scale: 2, default: 0 })
  total_amount: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // 🔥 RELATION
  @OneToMany(() => OrderItem, (item) => item.order)
  items: OrderItem[];
}