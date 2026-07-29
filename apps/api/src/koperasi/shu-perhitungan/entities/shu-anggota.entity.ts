//===================================================
// D:\aruna\apps\api\src\koperasi\shu-perhitungan\entities\shu-anggota.entity.ts
//===================================================

import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn
} from "typeorm";

@Entity({ schema: "koperasi", name: "shu_anggota" })
export class ShuAnggota {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  shu_perhitungan_id: string;

  @Column({ type: "uuid" })
  anggota_id: string;

  @Column({ type: "numeric", precision: 18, scale: 2 })
  total_simpanan: number;

  @Column({ type: "numeric", precision: 5, scale: 2 })
  bobot: number;

  @Column({ type: "numeric", precision: 18, scale: 2 })
  nominal_shu: number;

  @Column()
  status_anggota: string;

  @Column({ default: "belum" })
  status_pencairan: "belum" | "proses" | "cair";

  @Column({ type: "date", nullable: true })
  kontribusi_mulai?: Date;

  @Column({ type: "date", nullable: true })
  kontribusi_sampai?: Date;

  @CreateDateColumn()
  dihitung_at: Date;

  @Column({ type: "uuid", nullable: true })
  dihitung_by?: string;
}
