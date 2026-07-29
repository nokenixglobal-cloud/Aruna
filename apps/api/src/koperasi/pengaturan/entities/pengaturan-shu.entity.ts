//============================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\services\pengaturan-shu.service.ts
//============================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ schema: 'koperasi', name: 'shu_pengaturan' })
export class PengaturanShu {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  company_id: string;

  @Column()
  tahun_buku: number;

  @Column('numeric', { precision: 5, scale: 2 })
  persen_cadangan: number;

  @Column('numeric', { precision: 5, scale: 2 })
  persen_jasa_anggota: number;

  @Column('numeric', { precision: 5, scale: 2 })
  persen_pengurus: number;

  @Column('numeric', { precision: 5, scale: 2 })
  persen_dana_sosial: number;

  @Column('numeric', { precision: 5, scale: 2 })
  bobot_simpanan: number;

  @Column('numeric', { precision: 5, scale: 2 })
  bobot_partisipasi: number;

  @Column({ default: 'aktif' })
  status: string;

  @Column({ default: 'AKTIF' })
  status_anggota: string;

  @Column({ default: 0 })
  minimal_bulan_keanggotaan: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
