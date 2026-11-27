import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ schema: 'companies', name: 'company_documents' })
@Index(['company_id', 'category', 'updated_at'])
export class CompanyDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  company_id: string;

  @Column({ type: 'uuid', nullable: true })
  format_id?: string | null;

  @Column({ type: 'varchar', length: 24 })
  category: string;

  @Column({ type: 'varchar', length: 180 })
  title: string;

  @Column({ name: 'keterangan', type: 'text', nullable: true })
  description?: string | null;

  @Column({ name: 'file_path', type: 'text' })
  file_url: string;

  @Column({ name: 'file_name', type: 'varchar', length: 255, nullable: true })
  original_filename: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  mime_type?: string | null;

  @Column({ type: 'bigint', nullable: true })
  file_size?: string | null;

  @Column({ type: 'varchar', length: 24, default: 'aktif' })
  status: string;

  @Column({ name: 'sumber', type: 'varchar', length: 24, default: 'system' })
  source: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;
}
