//===========================================================================
// D:\aruna\apps\api\src\koperasi\simpanan\entities\simpanan-anggota.entity.ts
//===========================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from "typeorm";

export type JenisSimpanan =
  | "pokok"
  | "wajib"
  | "sukarela"
  | "berjangka";

@Entity({ schema: "koperasi", name: "simpanan_anggota" })
@Index(["anggota_id"])
@Index(["jenis_simpanan"])
@Index(["accounting_period_id"])
@Index(
  ["anggota_id", "jenis_simpanan", "periode_bulan"],
  { unique: true }
)
export class SimpananAnggota {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  // ===============================
  // RELASI ANGGOTA
  // ===============================
  @Column("uuid")
  anggota_id: string;

  // ===============================
  // PERIODE AKUNTANSI (WAJIB)
  // ===============================
  @Column("uuid")
  accounting_period_id: string;

  // ===============================
  // JENIS SIMPANAN
  // ===============================
  @Column({ length: 30 })
  jenis_simpanan: JenisSimpanan;

  // ===============================
  // NILAI TRANSAKSI
  // ===============================
  @Column("numeric", { precision: 18, scale: 2, default: 0 })
  debit: number;

  @Column("numeric", { precision: 18, scale: 2, default: 0 })
  kredit: number;

  // ===============================
  // TANGGAL TRANSAKSI
  // ===============================
  @Column({ type: "date" })
  tanggal: Date;

  // ===============================
  // PERIODE SIMPANAN (BULAN KEWAJIBAN)
  // ===============================
  @Column({ type: "varchar", length: 7 })
  periode_bulan: string; // format: YYYY-MM


  // ===============================
  // REFERENSI (OPSIONAL)
  // ===============================
  @Column({ length: 30, nullable: true })
  reference_type?: string;

  @Column("uuid", { nullable: true })
  reference_id?: string;

  // ===============================
  // AUDIT
  // ===============================
  @Column("uuid", { nullable: true })
  created_by?: string;

  @CreateDateColumn({ type: "timestamp" })
  created_at: Date;
}
