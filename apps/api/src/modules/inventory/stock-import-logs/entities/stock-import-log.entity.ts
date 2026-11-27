//====================================================================================
// apps\api\src\modules\inventory\stock-import-logs\entities\stock-import-log.entity.ts
//====================================================================================

import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity({
  name: "inventory_stock_import_logs",
  schema: "inventory",
})
export class StockImportLog {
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
    type: "varchar",
    length: 255,
    nullable: true,
  })
  file_name: string | null;

  @Column({
    type: "integer",
    default: 0,
  })
  total_rows: number;

  @Column({
    type: "integer",
    default: 0,
  })
  success_rows: number;

  @Column({
    type: "integer",
    default: 0,
  })
  failed_rows: number;

  @Column({
    type: "uuid",
    nullable: true,
  })
  imported_by: string | null;

  @CreateDateColumn({
    type: "timestamp",
  })
  created_at: Date;
}

