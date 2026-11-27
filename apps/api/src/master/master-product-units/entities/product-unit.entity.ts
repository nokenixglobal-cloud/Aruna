//================================================================================
// apps\api\src\master\master-product-units\entities\product-unit.entity.ts
//================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

@Entity({
  schema: "master",
  name: "product_units",
})
@Index(
  "uq_master_product_units_name",
  ["name"],
  { unique: true },
)
export class ProductUnitEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    type: "varchar",
    length: 100,
  })
  name: string;

  @Column({
    type: "varchar",
    length: 20,
    nullable: true,
  })
  symbol: string | null;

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

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}