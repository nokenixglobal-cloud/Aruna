//=========================================================================
// apps\api\src\tenant\tenant-identity\entities\tenant-entity.ts
//=========================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { BidangUsahaEntity } from './bidang-usaha.entity';
@Entity({ schema: 'core', name: 'tenants' })
export class TenantEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // ================= IDENTITAS DASAR =================
  @Column({ type: 'varchar', length: 200, nullable: true })
  nama: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  tagline: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  slug: string;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  // ================= MEDIA =================
  @Column({ type: 'text', nullable: true })
  logo_url: string;

  @Column({ type: 'text', nullable: true })
  banner: string;

  // ================= JAM OPERASIONAL =================
  @Column({ type: 'time', nullable: true })
  jam_buka: string;

  @Column({ type: 'time', nullable: true })
  jam_tutup: string;

  // ================= KONTAK =================
  @Column({ type: 'varchar', length: 50, nullable: true })
  telepon: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  email: string;

  // ================= SOSIAL =================
  @Column({ type: 'varchar', length: 150, nullable: true })
  instagram: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  facebook: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  tiktok: string;

  // ================= ALAMAT =================
  @Column({ type: 'text', nullable: true })
  alamat: string;

  @Column({ type: 'text', nullable: true })
  alamat_detail: string;

  @Column({ type: 'varchar', nullable: true })
  provinsi_id: string;

  @Column({ type: 'varchar', nullable: true })
  kabupaten_id: string;

  @Column({ type: 'varchar', nullable: true })
  kecamatan_id: string;

  @Column({ type: 'varchar', nullable: true })
  desa_id: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  shipping_postal_code: string | null;

  @Column({ type: 'numeric', precision: 10, scale: 7, nullable: true })
  shipping_latitude: string | null;

  @Column({ type: 'numeric', precision: 10, scale: 7, nullable: true })
  shipping_longitude: string | null;

  // ================= BANK =================
  @Column({ type: 'varchar', length: 150, nullable: true })
  bank_name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  bank_account: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  bank_holder: string;

// ================= BIDANG USAHA =================

  @Column({
    name: 'bidang_usaha_id',
    type: 'uuid',
    nullable: true,
  })
  bidang_usaha_id: string | null;

  @ManyToOne(
    () => BidangUsahaEntity,
    {
      nullable: true,
      onDelete: 'SET NULL',
    },
  )
  @JoinColumn({
    name: 'bidang_usaha_id',
    referencedColumnName: 'id',
  })
  sector: BidangUsahaEntity | null;

  // ================= SYSTEM =================
  @Column({ type: 'boolean', default: false })
  is_identity_final: boolean;

  @Column({ type: 'timestamp', nullable: true })
  identity_locked_at: Date;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;
}


