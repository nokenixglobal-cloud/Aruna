//==========================================================================
// apps\api\src\modules\inventory\stock-alerts\entities\stock-alert.entity.ts
//==========================================================================

import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity({
  name: "inventory_stock_alerts",
  schema: "inventory",
})
export class StockAlert {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    type: "uuid",
    nullable: true,
  })
  tenant_id: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  unit_uuid: string | null;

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

  @Column({
    type: "numeric",
    precision: 15,
    scale: 2,
    default: 0,
  })
  min_qty: number;
}

