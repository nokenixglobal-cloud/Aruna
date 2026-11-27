//=======================================================================================
// apps/api/src/productions/product-categories-configuration/entities/product-category-configuration.entity.ts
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

@Index(
  "idx_product_categories_configuration_tenant",
  ["tenant_id"],
)
@Index(
  "idx_product_categories_configuration_company",
  ["company_id"],
)
@Index(
  "idx_product_categories_configuration_unit",
  ["unit_uuid"],
)
@Index(
  "idx_product_categories_configuration_master",
  ["master_product_category_id"],
)
@Entity({
  name: "product_categories_configuration",
  schema: "inventory",
})
export class ProductCategoryConfigurationEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  // ============================================================
  // OWNER / SCOPE
  //
  // TENANT:
  // tenant_id = VALUE
  // company_id = NULL
  // unit_uuid = NULL
  //
  // UNIT:
  // tenant_id = NULL
  // company_id = VALUE
  // unit_uuid = VALUE
  // ============================================================

  @Column({
    type: "uuid",
    nullable: true,
  })
  tenant_id: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  company_id: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  unit_uuid: string | null;

  // ============================================================
  // MASTER REFERENCE
  // ============================================================

  @Column({
    type: "uuid",
    nullable: true,
  })
  master_product_category_id: string | null;

  // ============================================================
  // CUSTOM
  // ============================================================

  @Column({
    type: "boolean",
    default: false,
  })
  is_custom: boolean;

  // ============================================================
  // CATEGORY DATA
  // ============================================================

  @Column({
    type: "varchar",
    length: 50,
  })
  code: string;

  @Column({
    type: "varchar",
    length: 100,
  })
  name: string;

  @Column({
    type: "text",
    nullable: true,
  })
  description: string | null;

  @Column({
    type: "varchar",
    length: 100,
    nullable: true,
  })
  icon: string | null;

  // ============================================================
  // STATUS
  // ============================================================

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

  // ============================================================
  // AUDIT
  // ============================================================

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn({
    nullable: true,
  })
  deleted_at: Date | null;
}