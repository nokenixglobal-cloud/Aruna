//==============================================================================
// apps\api\src\modules\inventory\stock-balances\entities\stock-balance.entity.ts
//==============================================================================

import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({
  name: "inventory_stocks",
  schema: "inventory",
})
export class StockBalanceEntity {
  //==========================================================================
  // PRIMARY KEY
  //==========================================================================

  @PrimaryGeneratedColumn("uuid")
  id: string;

  //==========================================================================
  // INVENTORY REFERENCE
  //==========================================================================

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
    type: "uuid",
  })
  warehouse_id: string;

  //==========================================================================
  // SCOPE / OWNERSHIP
  //==========================================================================

  @Column({
    type: "uuid",
    nullable: true,
  })
  unit_uuid: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  tenant_id: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  company_id: string | null;

  //==========================================================================
  // STOCK
  //==========================================================================

  @Column({
    type: "numeric",
    precision: 15,
    scale: 3,
    default: 0,
  })
  qty_on_hand: number;

  @Column({
    type: "integer",
    default: 0,
  })
  qty_reserved: number;

  @Column({
    type: "numeric",
    precision: 15,
    scale: 3,
    default: 0,
  })
  qty_available: number;

  //==========================================================================
  // MOVEMENT
  //==========================================================================

  @Column({
    type: "timestamp",
    nullable: true,
  })
  last_movement_at: Date | null;

  //==========================================================================
  // AUDIT
  //==========================================================================

  @CreateDateColumn({
    type: "timestamp",
    name: "created_at",
  })
  created_at: Date;

  @UpdateDateColumn({
    type: "timestamp",
    name: "updated_at",
  })
  updated_at: Date;
}

