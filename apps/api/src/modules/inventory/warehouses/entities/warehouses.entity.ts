//=================================================================================

// apps\api\src\modules\inventory\warehouses\entities\warehouses.entity.ts

//=================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from "typeorm";

@Entity({
  name: "inventory_warehouses",
  schema: "inventory",
})
export class WarehouseEntity {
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
    type: "varchar",
    length: 150,
  })
  name: string;

  @Column({
    type: "varchar",
    length: 50,
    nullable: true,
  })
  code: string | null;

  @Column({
    type: "text",
    nullable: true,
  })
  description: string | null;

  @Column({
    type: "text",
    nullable: true,
  })
  address: string | null;

  @Column({
    type: "numeric",
    precision: 18,
    scale: 2,
    default: 0,
  })
  capacity: number;

  @Column({
    type: "uuid",
    nullable: true,
  })
  product_unit_id: string | null;

  @Column({
    type: "numeric",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  temperature: number | null;

  @Column({
    type: "boolean",
    default: true,
  })
  is_active: boolean;

  @CreateDateColumn({
    type: "timestamp",
    name: "created_at",
  })
  created_at: Date;
}

