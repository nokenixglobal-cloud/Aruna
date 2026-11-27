//=================================================================================
// apps/api/src/modules/inventory/stock-opname/entities/stock-opname-item.entity.ts
//=================================================================================

import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity({
  name: "inventory_opname_items",
  schema: "inventory",
})
@Index(
  "idx_inventory_opname_items_opname_id",
  ["opname_id"],
)
@Index(
  "idx_inventory_opname_items_product_variant",
  ["product_id", "variant_id"],
)
export class StockOpnameItem {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    type: "uuid",
  })
  opname_id: string;

  @Column({
    type: "uuid",
  })
  product_id: string;

  @Column({
    type: "uuid",
    nullable: true,
  })
  variant_id: string | null;

  @Column({
    type: "numeric",
    precision: 15,
    scale: 3,
    default: 0,
  })
  system_qty: number;

  @Column({
    type: "numeric",
    precision: 15,
    scale: 3,
    default: 0,
  })
  counted_qty: number;

  @Column({
    type: "numeric",
    precision: 15,
    scale: 3,
    insert: false,
    update: false,
    asExpression: "counted_qty - system_qty",
    generatedType: "STORED",
  })
  difference_qty: number;

  @Column({
    type: "text",
    nullable: true,
  })
  notes: string | null;

  @CreateDateColumn({
    type: "timestamp",
  })
  created_at: Date;
}