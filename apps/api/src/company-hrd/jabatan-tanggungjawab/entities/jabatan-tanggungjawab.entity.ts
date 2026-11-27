//=======================================================================================
// apps\api\src\company-hrd\jabatan-tanggungjawab\entities\jabatan-tanggungjawab.entity.ts
//=======================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

@Entity({
  schema: "companies",
  name: "company_jabatan_tanggung_jawab",
})
@Index(["jabatan_id", "sort_order"], { unique: true })
export class JabatanTanggungjawab {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Index()
  @Column({
    type: "uuid",
  })
  jabatan_id: string;

  @Column({
    type: "text",
  })
  description: string;

  @Column({
    type: "integer",
    default: 1,
  })
  sort_order: number;

  @CreateDateColumn({
    type: "timestamp",
    default: () => "now()",
  })
  created_at: Date;

  @UpdateDateColumn({
    type: "timestamp",
    default: () => "now()",
  })
  updated_at: Date;
}