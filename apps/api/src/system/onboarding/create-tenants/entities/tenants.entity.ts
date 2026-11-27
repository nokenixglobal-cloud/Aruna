//=================================================================
// apps\api\src\system\create-tenants\entities\tenants.entity.ts
//=================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

@Entity({
  name: "tenants",
  schema: "core",
})
export class TenantEntity {
  // ==================================================
  // PRIMARY KEY
  // ==================================================

  @PrimaryGeneratedColumn("uuid")
  id: string;

  // ==================================================
  // BASIC IDENTITY
  // ==================================================

  @Column({
    name: "nama",
    type: "varchar",
    length: 200,
    nullable: false,
  })
  name: string;

  @Column({
    type: "varchar",
    length: 150,
    unique: true,
    nullable: false,
  })
  slug: string;

  @Column({
    type: "text",
    nullable: true,
  })
  description?: string;

  // ==================================================
  // LOCATION
  // ==================================================

  @Column({
    name: "alamat",
    type: "text",
    nullable: true,
  })
  address?: string;

  @Index("idx_tenants_provinsi_id")
  @Column({
    name: "provinsi_id",
    type: "varchar",
    nullable: true,
  })
  provinsi_id?: string;

  @Index("idx_tenants_kabupaten_id")
  @Column({
    name: "kabupaten_id",
    type: "varchar",
    nullable: true,
  })
  kabupaten_id?: string;

  @Index("idx_tenants_kecamatan_id")
  @Column({
    name: "kecamatan_id",
    type: "varchar",
    nullable: true,
  })
  kecamatan_id?: string;

  @Index("idx_tenants_desa_id")
  @Column({
    name: "desa_id",
    type: "varchar",
    nullable: true,
  })
  desa_id?: string;

  @Column({ name: "shipping_postal_code", type: "varchar", length: 10, nullable: true })
  shipping_postal_code?: string | null;

  @Column({ name: "shipping_latitude", type: "numeric", precision: 10, scale: 7, nullable: true })
  shipping_latitude?: number | null;

  @Column({ name: "shipping_longitude", type: "numeric", precision: 10, scale: 7, nullable: true })
  shipping_longitude?: number | null;

  // ==================================================
  // BUSINESS SECTOR
  // ==================================================

  @Column({
    name: "bidang_usaha_id",
    type: "uuid",
    nullable: true,
  })
  bidang_usaha_id?: string;

  // ==================================================
  // BRANDING & CONTACT
  // ==================================================

  @Column({
    type: "varchar",
    length: 50,
    nullable: true,
  })
  telepon?: string;

  @Column({
    type: "text",
    nullable: true,
  })
  logo_url?: string;

  @Column({
    type: "text",
    nullable: true,
  })
  banner?: string;

  @Column({
    type: "varchar",
    length: 150,
    nullable: true,
  })
  email?: string;

  @Column({
    type: "varchar",
    length: 255,
    nullable: true,
  })
  tagline?: string;

  // ==================================================
  // BANK INFORMATION
  // ==================================================

  @Column({
    type: "varchar",
    length: 150,
    nullable: true,
  })
  bank_name?: string;

  @Column({
    type: "varchar",
    length: 100,
    nullable: true,
  })
  bank_account?: string;

  @Column({
    type: "varchar",
    length: 150,
    nullable: true,
  })
  bank_holder?: string;

  // ==================================================
  // SOCIAL MEDIA
  // ==================================================

  @Column({
    type: "varchar",
    length: 150,
    nullable: true,
  })
  instagram?: string;

  @Column({
    type: "varchar",
    length: 150,
    nullable: true,
  })
  facebook?: string;

  @Column({
    type: "varchar",
    length: 150,
    nullable: true,
  })
  tiktok?: string;

  // ==================================================
  // OPERATIONAL HOURS
  // ==================================================

  @Column({
    type: "time",
    nullable: true,
  })
  jam_buka?: string;

  @Column({
    type: "time",
    nullable: true,
  })
  jam_tutup?: string;

  // ==================================================
  // IDENTITY LOCK
  // ==================================================

  @Column({
    type: "boolean",
    default: false,
  })
  is_identity_final: boolean;

  @Column({
    type: "timestamp without time zone",
    nullable: true,
  })
  identity_locked_at?: Date;

  // ==================================================
  // STATUS
  // ==================================================

  @Column({
    type: "boolean",
    default: true,
  })
  is_active: boolean;

  // ==================================================
  // AUDIT
  // ==================================================

  @CreateDateColumn({
    name: "created_at",
    type: "timestamp without time zone",
    default: () => "now()",
  })
  created_at: Date;

  @UpdateDateColumn({
    name: "updated_at",
    type: "timestamp without time zone",
    default: () => "now()",
  })
  updated_at: Date;
}
