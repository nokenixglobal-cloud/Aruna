//================================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\entities\pengaturan-anggota.entity.ts
//================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';

@Entity({ name: 'anggota_pengaturan', schema: 'koperasi' })
@Unique(['company_id'])
export class PengaturanAnggota {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // ================= REGISTRASI =================
  @Column({ default: false })
  auto_approve_anggota: boolean;

  @Column({ default: true })
  wajib_verifikasi_identitas: boolean;

  @Column({ default: true })
  wajib_upload_dokumen: boolean;

  // ================= PENOMORAN =================
  @Column({ default: true })
  auto_generate_nomor: boolean;

  @Column({ default: true })
  gunakan_tahun: boolean;

  @Column({ default: false })
  pakai_bulan: boolean;

	@Column({ type: 'varchar', length: 20, nullable: true })
	prefix_nomor: string | null;

	@Column({ type: 'varchar', length: 20, nullable: true })
	kode_koperasi: string | null;

	@Column({ type: 'varchar', length: 5, nullable: true })
	separator: string | null;

  @Column({ type: 'int', default: 4 })
  panjang_urutan: number;

  @Column({ type: 'int', default: 0 })
  nomor_terakhir: number;

  // ================= STATUS =================
	@Column({ type: 'int', nullable: true })
	masa_aktif_bulan: number | null;

  @Column({ default: true })
  auto_nonaktif_jika_nunggak: boolean;

	@Column({ type: 'int', nullable: true })
	batas_tunggakan_bulan: number | null;

  @Column({ default: true })
  izinkan_reaktivasi: boolean;

  // ================= RELASI =================
  @Column()
  company_id: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
