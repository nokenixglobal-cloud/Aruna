//=================================================================================
// apps\api\src\modules\inventory\showcases\entities\showcases.entity.ts
//=================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from "typeorm";

@Entity({
  name: "showcases",
  schema: "inventory",
})
export class ShowcaseEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  // Ownership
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

  // Warehouse
  @Column({
    type: "uuid",
  })
  warehouse_id: string;

  // Showcase
  @Column({
    type: "varchar",
    length: 255,
  })
  name: string;

  @Column({
    type: "text",
    nullable: true,
  })
  description: string | null;

  @Column({
    type: "boolean",
    default: true,
  })
  is_active: boolean;

  @Column({
    type: "integer",
    default: 0,
  })
  sort_order: number;

  @CreateDateColumn({
    type: "timestamp",
    name: "created_at",
  })
  created_at: Date;
}