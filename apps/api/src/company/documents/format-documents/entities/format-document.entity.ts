//============================================================================================
// D:\aruna\apps\api\src\company\documents\format-documents\entities\format-document.entity.ts
//============================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";

import { TemplateDocument } from "../../../../system/settings/templates/entities/template.entity";

@Entity({ schema: "documents", name: "format_documents" })
export class FormatDocument {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  company_id: string;

  @Column({ type: "uuid" })
  template_id: string;

  @Column({ type: "varchar" })
  jenis: string;

  @Column({ default: true })
  is_active: boolean;

  @Column({ default: false })
  is_override: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // relasi ke template
  @ManyToOne(() => TemplateDocument)
  @JoinColumn({ name: "template_id" })
  template: TemplateDocument;
}