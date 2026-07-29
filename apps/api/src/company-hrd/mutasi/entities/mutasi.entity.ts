//==================================================================
// D:\aruna\apps\api\src\company-hrd\mutasi\entities\mutasi.entity.ts
//==================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ schema: 'companies', name: 'company_mutasi' })
export class Mutasi {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  company_id: string;

  @Column()
  manpower_id: string;

  @Column()
  jabatan_id: string;

  @Column({ nullable: true })
  unit_usaha_id?: string;

  @Column({ default: 'company' })
  penempatan_type: 'company' | 'unit';

  @Column({ nullable: true })
  alasan?: string;

  @Column({ default: 'pending' })
  status: 'pending' | 'approved' | 'rejected';

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}