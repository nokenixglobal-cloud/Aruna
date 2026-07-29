//====================================================================================
// D:\aruna\apps\api\src\upload\company-documents\entities\manpower-document.entity.ts
//====================================================================================

import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';

@Entity({
  schema: 'companies',
  name: 'company_manpower_documents',
})
export class ManpowerDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /* ================= RELATION ================= */

  @Index()
  @Column({ type: 'uuid' })
  company_id: string;

  @Index()
  @Column({ type: 'uuid' })
  manpower_id: string;

  /* ================= FILE ================= */

  @Column({ type: 'varchar', length: 255 })
  filename: string;

  // 🔥 FIX DI SINI
  @Column({ type: 'text', name: 'file_path' })
  file_path: string;

  @Column({ type: 'varchar', length: 100 })
  mime: string;

  @Column({ type: 'int' })
  size: number;

  /* ================= AUDIT ================= */

  @CreateDateColumn()
  created_at: Date;
}