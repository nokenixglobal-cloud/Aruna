//==================================================
// apps\api\src\master\template-documents\entities\template.entity.ts
//==================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

@Entity({ schema: "settings", name: "template_documents" })
export class TemplateDocument {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Index({ unique: true })
  @Column({ length: 100 })
  kode: string;

  @Column({ length: 200 })
  name: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Index()
  @Column({ length: 100 })
  jenis: string;

  @Column({ type: "text" })
  file_path: string;

  @Column({ length: 255, nullable: true })
  file_name?: string;

  @Column({ length: 100, nullable: true })
  mime_type?: string;

  @Column({ type: "bigint", nullable: true })
  file_size?: number;

  @Column({ default: 1 })
  version: number;

  @Index()
  @Column({ default: true })
  is_active: boolean;

  @Column({ default: true })
  is_system: boolean;

  @Column({ type: "uuid", nullable: true })
  created_by?: string;

  @Column({ type: "uuid", nullable: true })
  updated_by?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}