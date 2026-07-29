//=================================================================================
// D:\aruna\apps\api\src\koperasi\pengaturan\entities\pengaturan-simpanan.entity.ts
//=================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ schema: 'koperasi', name: 'simpanan_pengaturan' })
export class PengaturanSimpanan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  company_id: string;

  @Column()
  tahun_buku: number;

  @Column('numeric', { precision: 18, scale: 2, default: 0 })
  simpanan_pokok: number;

  @Column('numeric', { precision: 18, scale: 2, default: 0 })
  simpanan_wajib: number;

  @Column({ default: true })
  sukarela_aktif: boolean;

  @Column({ default: false })
  berjangka_aktif: boolean;

  @Column('numeric', { precision: 18, scale: 2, default: 0 })
  saldo_mengendap: number;

  @Column({ default: true })
  tarik_sukarela: boolean;

  @Column('numeric', { precision: 5, scale: 2, default: 0 })
  bunga_sukarela: number;

  @Column('numeric', { precision: 5, scale: 2, default: 0 })
  jasa_modal_pokok: number;

  @Column({ default: 12 })
  periode_bunga: number;

  @Column('numeric', { precision: 5, scale: 2, default: 0 })
  denda_telat: number;

  @Column({ default: true })
  auto_potong_shu: boolean;

  @Column({ default: 'aktif' })
  status: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
