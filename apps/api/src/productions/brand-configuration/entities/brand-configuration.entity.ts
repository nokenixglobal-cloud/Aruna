//==========================================================================================
// apps/api/src/productions/brand-configuration/entities/brand-configuration.entity.ts
//==========================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({
  schema: "inventory",
  name: "brand_configuration",
})
@Index(
  "idx_brand_configuration_tenant",
  ["tenant_id"],
)
@Index(
  "idx_brand_configuration_unit",
  ["unit_uuid"],
)
@Index(
  "idx_brand_configuration_master",
  ["master_brand_id"],
)
export class BrandConfigurationEntity {
  // =====================================================
  // PRIMARY KEY
  // =====================================================

  @PrimaryGeneratedColumn("uuid")
  id: string;

  // =====================================================
  // TENANT SCOPE
  //
  // Tenant:
  //   tenant_id = UUID
  //   unit_uuid = NULL
  //
  // Company Unit:
  //   tenant_id = NULL
  //   unit_uuid = UUID
  // =====================================================

  @Column({
    type: "uuid",
    nullable: true,
  })
  tenant_id: string | null;

  // =====================================================
  // COMPANY UNIT SCOPE
  // =====================================================

  @Column({
    type: "uuid",
    nullable: true,
  })
  unit_uuid: string | null;

  // =====================================================
  // MASTER BRAND REFERENCE
  //
  // NULL:
  //   Brand custom.
  //
  // TERISI:
  //   Brand berasal dari master.
  // =====================================================

  @Column({
    type: "uuid",
    nullable: true,
  })
  master_brand_id: string | null;

  // =====================================================
  // BRAND DATA
  // =====================================================

  @Column({
    type: "varchar",
    length: 255,
  })
  name: string;

  @Column({
    type: "varchar",
    length: 50,
    nullable: true,
  })
  kode: string | null;

  @Column({
    type: "text",
    nullable: true,
  })
  description: string | null;

  // =====================================================
  // STATUS
  // =====================================================

  @Column({
    type: "boolean",
    default: true,
  })
  is_active: boolean;

  // =====================================================
  // AUDIT
  // =====================================================

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({
    type: "uuid",
    nullable: true,
  })
  created_by: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  updated_by: string | null;
}