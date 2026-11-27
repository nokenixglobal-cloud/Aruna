//=============================================================================
// apps/api/src/modules/inventory/stock-opname/entities/stock-opname.entity.ts
//=============================================================================

import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity({
  name: "inventory_opnames",
  schema: "inventory",
})
@Index(
  "idx_inventory_opnames_tenant_warehouse_date",
  ["tenant_id", "warehouse_id", "opname_date"],
)
@Index(
  "idx_inventory_opnames_unit_warehouse_date",
  ["unit_uuid", "warehouse_id", "opname_date"],
)
@Index(
  "idx_inventory_opnames_status",
  ["status"],
)
export class StockOpname {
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
  warehouse_id: string;

  @Column({
    type: "date",
  })
  opname_date: string;

  @Column({
    type: "varchar",
    length: 20,
    default: "draft",
  })
  status: string;

  @Column({
    type: "text",
    nullable: true,
  })
  notes: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  created_by: string | null;

  @CreateDateColumn({
    type: "timestamp",
  })
  created_at: Date;
}