//=================================================================================
// D:\aruna\apps\api\src\modules\inventory\warehouses\entities\warehouses.entity.ts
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

  @Column("uuid")
  unit_uuid: string;

  @Column({
    length: 150,
  })
  name: string;

  @Column({
    length: 50,
    nullable: true,
  })
  code: string;

  @Column({
    length: 30,
    nullable: true,
  })
  type: string;

  @Column({
    type: "text",
    nullable: true,
  })
  address: string;

  @Column({
    type: "numeric",
    precision: 18,
    scale: 2,
    default: 0,
  })
  capacity: number;

  @Column({
    type: "numeric",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  temperature?: number | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  product_unit_id?: string | null;

  @Column({
    default: true,
  })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;
}