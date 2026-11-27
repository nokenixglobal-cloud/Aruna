//============================================================================
// apps\api\src\company\company-legalitas\entities\company-legalitas.entity.ts
//============================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity({ schema: 'companies', name: 'company_legalities' })
export class CompanyLegalitas {

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  company_id: string;

  @Column({ type: 'varchar', length: 32, nullable: true })
  source_key?: string | null;

  @Column()
  nama: string;

  @Column({ nullable: true })
  nomor?: string;

  @Column({ type: 'date', nullable: true })
  tanggal_terbit?: string;

  @Column({ type: 'date', nullable: true })
  tanggal_berakhir?: string;

  @Column({ nullable: true })
  instansi_penerbit?: string;

  @Column({ type: 'text', nullable: true })
  nama_notaris?: string;

  @Column({ type: 'text', nullable: true })
  kedudukan_notaris?: string;

  @Column({ type: 'text', nullable: true })
  klasifikasi?: string;

  @Column({ type: 'text', nullable: true })
  kualifikasi?: string;

  @Column({ nullable: true })
  keterangan?: string;

  @Column({ nullable: true })
  file_url?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at: Date;
}
