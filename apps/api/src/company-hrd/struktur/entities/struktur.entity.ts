//=======================================================================
// D:\aruna\apps\api\src\company-hrd\struktur\entities\struktur.entity.ts
//=======================================================================

import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn
} from "typeorm";

@Entity({ name: "company_struktur", schema: "companies" })
export class CompanyStruktur {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  company_id: string;

  @Column("uuid")
  jabatan_id: string;

  @Column("uuid", { nullable: true })
  unit_id: string | null;

  @Column("uuid", { nullable: true })
  parent_id: string | null;

  @Column({ length: 50, nullable: true })
  kode_posisi: string;

  @Column({ default: 1 })
  level_posisi: number;

  @Column({ default: false })
  is_active: boolean;

  @Column({ type: "timestamp", default: () => "now()" })
  created_at: Date;

  @Column({ type: "timestamp", default: () => "now()" })
  updated_at: Date;
}