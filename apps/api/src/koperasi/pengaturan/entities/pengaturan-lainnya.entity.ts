//================================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\entities\pengaturan-lainnya.entity.ts
//================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';

@Entity({ name: 'pengaturan_lainnya', schema: 'koperasi' })
@Unique(['company_id'])
export class PengaturanLainnya {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // ================= MEKANISME DISTRIBUSI =================
  @Column({ default: true })
  auto_masuk_simpanan: boolean;

  @Column({ default: false })
  boleh_tarik_tunai: boolean;

  @Column({ type: 'numeric', precision: 15, scale: 2, default: 0 })
  minimal_pencairan: number;

  // ================= PERLAKUAN ANGGOTA =================
  @Column({ default: false })
  anggota_menunggak_dapat_shu: boolean;

  @Column({ default: true })
  auto_potong_tunggakan: boolean;

  @Column({ default: false })
  anggota_nonaktif_ikut: boolean;

  // ================= PEMBULATAN =================
  @Column({ type: 'smallint', default: 2 })
  pembulatan_desimal: number;

  @Column({ type: 'varchar', length: 20, default: 'CADANGAN' })
  sisa_pembulatan_ke: string;

  // ================= LOCK & KEAMANAN =================
  @Column({ default: true })
  auto_lock_setelah_distribusi: boolean;

  @Column({ default: true })
  butuh_approval_unlock: boolean;

  // ================= RELASI =================
  @Column()
  company_id: string;

  // ================= AUDIT =================
  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
