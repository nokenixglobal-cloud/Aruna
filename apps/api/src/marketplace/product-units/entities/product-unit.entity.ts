//================================================================================
// D:\aruna\apps\api\src\marketplace\product-units\entities\product-unit.entity.ts
//================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

export enum ProductUnitScope {
  SYSTEM = "system",
  UNIT = "unit",
}

@Index(
  "uq_product_unit_name_scope_unit",
  ["name", "scope", "unit_uuid"],
  { unique: true }
)
@Entity({ schema: "inventory", name: "product_units" })
export class ProductUnitEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 20, nullable: true })
  symbol?: string;

  @Column({ length: 100 })
  name: string;  

  @Column({
    type: "enum",
    enum: ProductUnitScope,
    default: ProductUnitScope.SYSTEM,
  })
  scope: ProductUnitScope;

  @Column({ type: "uuid", nullable: true })
  unit_uuid?: string | null;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}