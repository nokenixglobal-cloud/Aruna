//=================================================================
// D:\aruna\apps\api\src\modules\tenants\entities\tenants.entity.ts
//=================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity({ name: 'tenants', schema: 'core' })
export class TenantEntity {
  // ==================================================
  // PRIMARY KEY
  // ==================================================
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // ==================================================
  // BASIC IDENTITY
  // ==================================================
  @Column({
    name: 'nama',
    type: 'varchar',
    length: 200,
    nullable: false,
  })
  name: string;

  @Column({
    type: 'varchar',
    length: 150,
    unique: true,
    nullable: false,
  })
  slug: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  description?: string;

  // ==================================================
  // BUSINESS SECTOR (FK → operations.bidang_usaha)
  // ==================================================
  @Index('idx_tenants_sector_uuid')
  @Column({
    name: 'sector_uuid',
    type: 'uuid',
    nullable: false,
  })
  sector_uuid: string;

  // ==================================================
  // LOCATION (FILLED VIA SETTINGS, NOT CREATE)
  // ==================================================
  @Column({
    type: 'text',
    nullable: true,
  })
  alamat_detail?: string;

  @Index('idx_tenants_provinsi_id')
  @Column({
    type: 'varchar',
    nullable: true,
  })
  provinsi_id?: string;

  @Index('idx_tenants_kabupaten_id')
  @Column({
    type: 'varchar',
    nullable: true,
  })
  kabupaten_id?: string;

  @Index('idx_tenants_kecamatan_id')
  @Column({
    type: 'varchar',
    nullable: true,
  })
  kecamatan_id?: string;

  @Index('idx_tenants_desa_id')
  @Column({
    type: 'varchar',
    nullable: true,
  })
  desa_id?: string;

  // ==================================================
  // BRANDING & CONTACT
  // ==================================================
  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  telepon?: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  logo_url?: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  banner?: string;

  // ==================================================
  // BANK INFORMATION
  // ==================================================
  @Column({ type: 'varchar', length: 150, nullable: true })
  bank_name?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  bank_account?: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  bank_holder?: string;

  // ==================================================
  // SOCIAL MEDIA
  // ==================================================
  @Column({ type: 'varchar', length: 150, nullable: true })
  instagram?: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  facebook?: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  tiktok?: string;

  // ==================================================
  // IDENTITY LOCK (SUPER ADMIN CONTROLLED)
  // ==================================================
  @Column({
    type: 'boolean',
    default: false,
  })
  is_identity_final: boolean;

  @Column({
    type: 'timestamp without time zone',
    nullable: true,
  })
  identity_locked_at?: Date;

  // ==================================================
  // STATUS
  // ==================================================
  @Column({
    type: 'boolean',
    default: true,
  })
  is_active: boolean;

  // ==================================================
  // AUDIT
  // ==================================================
  @CreateDateColumn({
    type: 'timestamp without time zone',
    default: () => 'now()',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp without time zone',
    default: () => 'now()',
  })
  updated_at: Date;
}
