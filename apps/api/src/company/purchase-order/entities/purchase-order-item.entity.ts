//======================================================================
// apps\api\src\company\purchase-order\entities\purchase-order-item.entity.ts
//======================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({
  name: "purchase_order_items",
  schema: "companies",
})
export class PurchaseOrderItemEntity {
  @PrimaryGeneratedColumn("uuid")
  purchase_order_item_uuid: string;

  @Column("uuid")
  purchase_order_uuid: string;

  @Column("uuid")
  product_id: string;

  @Column({
    type: "varchar",
    length: 255,
    nullable: true,
  })
  product_name?: string;

  @Column({
    type: "text",
  })
  description: string;

  @Column({
    type: "numeric",
    precision: 18,
    scale: 4,
    default: 1,
  })
  quantity: string;

  @Column({
    type: "varchar",
    length: 50,
    nullable: true,
  })
  unit?: string;

  @Column({
    type: "numeric",
    precision: 18,
    scale: 2,
    default: 0,
  })
  unit_price: string;

  @Column({
    type: "numeric",
    precision: 18,
    scale: 2,
    default: 0,
  })
  discount: string;

  @Column({
    type: "numeric",
    precision: 18,
    scale: 2,
    default: 0,
  })
  tax: string;

  @Column({
    type: "numeric",
    precision: 18,
    scale: 2,
    default: 0,
  })
  subtotal: string;

  @Column({
    type: "text",
    nullable: true,
  })
  notes?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}