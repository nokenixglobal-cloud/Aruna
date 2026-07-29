//========================================================================================
// D:\aruna\apps\api\src\koperasi\simpanan-berjangka\entities\simpanan-berjangka.entity.ts
//========================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({ schema: "koperasi", name: "simpanan_berjangka" })
export class SimpananBerjangka {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  anggota_id: string;

  @Column("uuid")
  company_id: string;

  @Column({ nullable: true })
  nomor_kontrak?: string;

  @Column("numeric", { precision: 18, scale: 2 })
  nominal: number;

  @Column("int")
  tenor_bulan: number;

  @Column("date")
  tanggal_mulai: Date;

  @Column("date")
  tanggal_jatuh_tempo: Date;

  @Column({
    type: "varchar",
    length: 20,
    default: "aktif",
  })
  status: "aktif" | "selesai" | "dibatalkan";

  @Column("uuid", { nullable: true })
  akun_kas_id?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
