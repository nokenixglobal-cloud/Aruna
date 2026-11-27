//==============================================================
// apps\api\src\company-hrd\manpower\entities\manpower.entity.ts
//==============================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Jabatan } from '../../../company-hrd/jabatan/entities/jabatan.entity';
import { CompanyUnitEntity } from '../../../company-units/entities/company-units.entity';

@Index(['company_id', 'jabatan_id'])
@Entity({
  schema: 'companies',
  name: 'company_manpower',
})
export class Manpower {

  /* ================= PRIMARY ================= */

  @PrimaryGeneratedColumn('uuid')
  id: string;


  /* ================= MULTI COMPANY ================= */

  @Index()
  @Column({ type: 'uuid' })
  company_id: string;


  /* ================= AUDIT ================= */

  @Column({ type: 'uuid', nullable: true })
  created_by?: string;

  @Column({ type: 'uuid', nullable: true })
  user_id?: string;


  /* ================= IDENTITAS ================= */

  @Column({ type: 'varchar', length: 255 })
  nama: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 150, nullable: true })
  email?: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  no_hp?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  nik?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  npwp?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  tempat_lahir?: string;

  @Column({ type: 'date', nullable: true })
  tanggal_lahir?: Date;

  @Column({ type: 'text', nullable: true })
  alamat?: string;


  /* ================= KUALIFIKASI ================= */

  @Column({ type: 'varchar', length: 255, nullable: true })
  pendidikan?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  keahlian?: string;

  @Column({ type: 'int', nullable: true })
  pengalaman_tahun?: number;


  /* ================= SERTIFIKASI ================= */

  @Column({ type: 'varchar', length: 255, nullable: true })
  sertifikasi?: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  nomor_sertifikat?: string;


  /* ================= PENEMPATAN ================= */

  @Index()
  @Column({ type: 'uuid', nullable: true })
  jabatan_id?: string;

  @ManyToOne(() => Jabatan, { nullable: true })
  @JoinColumn({ name: 'jabatan_id' })
  jabatan?: Jabatan;


  @Column({ type: 'uuid', nullable: true })
  unit_usaha_id?: string | null;

  @ManyToOne(() => CompanyUnitEntity, { nullable: true })
  @JoinColumn({ name: 'unit_usaha_id' })
  unit_usaha?: CompanyUnitEntity;


  @Column({
    type: 'varchar',
    length: 20,
    default: 'company',
  })
  penempatan_type: 'company' | 'unit';


  @Column({ type: 'text', nullable: true })
  alasan_penempatan?: string;


  /* ================= MEDIA ================= */

  @Column({ type: 'varchar', length: 255, nullable: true })
  foto?: string;


  /* ================= STATUS ================= */

  @Column({
    type: 'varchar',
    length: 20,
    default: 'pending',
  })
  status: 'pending' | 'approved' | 'rejected';

  @Column({ type: 'varchar', length: 16, default: 'active' })
  employment_status: 'active' | 'inactive';

  @Column({ type: 'date', nullable: true })
  tanggal_keluar?: Date | null;


  /* ================= TIMESTAMP ================= */

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

}
