//=============================================================================
// D:\aruna\apps\api\src\modules\inventory\product-outflow-methods\entities\outflow-methods.entity.ts
//=============================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from "typeorm";

@Entity({
  schema: "inventory",
  name: "product_outflow_methods",
})
export class OutflowMethodEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  code: string;

  @Column()
  name: string;

  @Column({
    type: "text",
    nullable: true,
  })
  description?: string;

  @Column({
    default: true,
  })
  is_active: boolean;

  @Column({
    default: 0,
  })
  sort_order: number;

  @Column({
    nullable: true,
  })
  unit_uuid?: string;

  @Column({
    default: "system",
  })
  scope: string;

  @Column({
    type: "timestamp",
    default: () => "now()",
  })
  created_at: Date;

  @Column({
    type: "timestamp",
    default: () => "now()",
  })
  updated_at: Date;

  @Column({
    type: "timestamp",
    nullable: true,
  })
  deleted_at?: Date;
}