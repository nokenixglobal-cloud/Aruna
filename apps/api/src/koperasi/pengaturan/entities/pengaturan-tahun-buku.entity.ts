//===========================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\entities\pengaturan-tahun-buku.entity.ts
//===========================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';

@Entity({ name: 'pengaturan_tahun_buku', schema: 'koperasi' })
@Unique(['company_id'])
export class PengaturanTahunBuku {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // ================= PERIODE =================
  @Column({ type: 'date' })
  tanggal_mulai: string;

  @Column({ type: 'date' })
  tanggal_tutup: string;

  // ================= STATUS =================
  @Column({ type: 'varchar', length: 10, default: 'AKTIF' })
  status_tahun_buku: 'AKTIF' | 'TUTUP';

  @Column({ default: false })
  kunci_transaksi: boolean;

  // ================= INTEGRASI SHU =================
  @Column({ default: true })
  shu_terikat_tahun_buku: boolean;

  @Column({ default: true })
  reset_saldo_shu_otomatis: boolean;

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
