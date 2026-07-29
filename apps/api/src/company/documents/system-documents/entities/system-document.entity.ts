//============================================================================================
// D:\aruna\apps\api\src\company\company-documents\system-documents\entities\system-document.entity.ts
//============================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

@Entity({
  schema: "documents",
  name: "system_documents",
})
export class SystemDocument {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Index()
  @Column({ type: "uuid", nullable: true })
  company_id?: string;

  @Index()
  @Column({ type: "uuid", nullable: true })
  unit_id?: string;

  @Column({ type: "varchar", length: 150 })
  name: string;

  @Column({ type: "varchar", length: 255 })
  file_path: string;

  @Column({ type: "varchar", length: 50 })
  category: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

