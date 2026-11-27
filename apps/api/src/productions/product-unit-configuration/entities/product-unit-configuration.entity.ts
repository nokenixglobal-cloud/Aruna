//=========================================================================
// apps\api\src\productions\product-unit-configuration\entities\product-unit-configuration.entity.ts
//=========================================================================

import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({
  schema: "inventory",
  name: "product_units_configuration",
})
@Index(
  "idx_product_units_configuration_scope",
  ["scope"],
)
@Index(
  "idx_product_units_configuration_tenant_id",
  ["tenant_id"],
)
@Index(
  "idx_product_units_configuration_unit_uuid",
  ["unit_uuid"],
)
@Index(
  "idx_product_units_configuration_master_id",
  ["master_product_unit_id"],
)
export class ProductUnitConfigurationEntity {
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
    type: "varchar",
    length: 20,
    default: "system",
  })
  scope: string;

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

  @CreateDateColumn({
    type: "timestamp",
  })
  created_at: Date;

  @UpdateDateColumn({
    type: "timestamp",
  })
  updated_at: Date;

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
  master_product_unit_id: string | null;
}