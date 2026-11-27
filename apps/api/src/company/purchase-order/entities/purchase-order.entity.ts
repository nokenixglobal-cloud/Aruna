//======================================================================
// apps\api\src\company\purchase-order\entities\purchase-order.entity.ts
//======================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({
  name: "purchase_orders",
  schema: "companies",
})
export class PurchaseOrderEntity {
  @PrimaryGeneratedColumn("uuid")
  purchase_order_uuid: string;

  @Column("uuid")
  company_id: string;

  @Column("uuid")
  unit_uuid: string;

  @Column("uuid")
  supplier_uuid: string;

  @Column({
    length: 100,
  })
  po_number: string;

  @Column({
    type: "date",
    default: () => "CURRENT_DATE",
  })
  po_date: Date;

  @Column({
    type: "date",
    nullable: true,
  })
  expected_delivery_date?: Date;

  @Column({
    length: 30,
    default: "draft",
  })
  status: string;

  @Column({
    type: "numeric",
    precision: 18,
    scale: 2,
    default: 0,
  })
  subtotal: string;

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
  shipping_cost: string;

  @Column({
    type: "numeric",
    precision: 18,
    scale: 2,
    default: 0,
  })
  grand_total: string;

  @Column({
    type: "text",
    nullable: true,
  })
  notes?: string;

  @Column("uuid", {
    nullable: true,
  })
  created_by?: string;

  @Column("uuid", {
    nullable: true,
  })
  approved_by?: string;

  @Column({
    type: "timestamp",
    nullable: true,
  })
  approved_at?: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}