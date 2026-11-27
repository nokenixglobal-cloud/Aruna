//=======================================================================================
// apps/api/src/productions/product-types-configuration/entities/product-type-configuration.entity.ts
//=======================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Index,
} from "typeorm";

@Index("idx_product_types_configuration_tenant", ["tenant_id"])
@Index("idx_product_types_configuration_company", ["company_id"])
@Index("idx_product_types_configuration_unit", ["unit_uuid"])
@Index(
  "idx_product_types_configuration_category",
  ["product_category_configuration_id"],
)
@Index(
  "idx_product_types_configuration_master",
  ["master_product_type_id"],
)
@Entity({
  name: "product_types_configuration",
  schema: "inventory",
})
export class ProductTypeConfigurationEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  // OWNER
  // TENANT:
  // tenant_id IS NOT NULL
  // company_id IS NULL
  // unit_uuid IS NULL
  //
  // UNIT:
  // tenant_id IS NULL
  // company_id IS NOT NULL
  // unit_uuid IS NOT NULL

  @Column({ type: "uuid", nullable: true })
  tenant_id: string | null;

  @Column({ type: "uuid", nullable: true })
  company_id: string | null;

  @Column({ type: "uuid", nullable: true })
  unit_uuid: string | null;

  // CATEGORY CONFIGURATION
  @Column({ type: "uuid" })
  product_category_configuration_id: string;

  // MASTER REFERENCE
  @Column({ type: "uuid", nullable: true })
  master_product_type_id: string | null;

  // CUSTOM
  @Column({ type: "boolean", default: false })
  is_custom: boolean;

  // PRODUCT TYPE DATA
  @Column({ type: "varchar", length: 50 })
  code: string;

  @Column({ type: "varchar", length: 100 })
  name: string;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ type: "varchar", length: 100, nullable: true })
  icon: string | null;

  // STATUS
  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @Column({ type: "integer", default: 0 })
  sort_order: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn({ nullable: true })
  deleted_at: Date | null;
}