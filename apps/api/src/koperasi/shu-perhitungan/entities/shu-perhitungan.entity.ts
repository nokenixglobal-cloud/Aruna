//===================================================
// D:\aruna\apps\api\src\koperasi\shu-perhitungan\entities\shu-perhitungan.entity.ts
//===================================================

import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn
} from "typeorm";

@Entity({ schema: "koperasi", name: "shu_perhitungan" })
export class ShuPerhitungan {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  shu_pengaturan_id: string;

  @Column({ type: "numeric", precision: 18, scale: 2 })
  total_shu: number;

  @Column({ default: "draft" })
  status: "draft" | "terkunci";

  @CreateDateColumn()
  dihitung_at: Date;

  @Column({ nullable: true })
  dikunci_at?: Date;

  @Column({ type: "uuid", nullable: true })
  dikunci_by?: string;
  
  @Column({ type: "int", nullable: false })
  periode_tahun: number;  
}
