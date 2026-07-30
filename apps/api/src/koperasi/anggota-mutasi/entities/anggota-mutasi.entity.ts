//=======================================================================
// apps\api\src\koperasi\anggota-mutasi\entities\anggota-mutasi.entity.ts
//=======================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Anggota } from "../../anggota/entities/anggota.entity";

export enum JenisMutasiAnggota {
  MASUK = "masuk",
  KELUAR = "keluar",
  PERUBAHAN_STATUS = "perubahan_status",
}

export enum StatusAnggotaMutasi {
  AKTIF = "aktif",
  PASIF = "pasif",
  KELUAR = "keluar",
}

export enum StatusApprovalMutasi {
  DRAFT = "draft",
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
}

@Entity({ schema: "koperasi", name: "anggota_mutasi" })
export class AnggotaMutasi {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  /* ================= RELASI ================= */

  @Column({ type: "uuid" })
  anggota_id: string;

  @ManyToOne(() => Anggota, { onDelete: "CASCADE" })
  @JoinColumn({ name: "anggota_id" })
  anggota?: Anggota;

  /* ================= DATA MUTASI ================= */

  @Column({
    type: "varchar",
    length: 30,
  })
  jenis_mutasi: JenisMutasiAnggota;

  @Column({
    type: "varchar",
    length: 20,
    nullable: true,
  })
  status_sebelum?: StatusAnggotaMutasi | null;

  @Column({
    type: "varchar",
    length: 20,
  })
  status_sesudah: StatusAnggotaMutasi;

  @Column({ type: "date" })
  tanggal_efektif: Date;

  @Column({ type: "text", nullable: true })
  keterangan?: string | null;

  /* ================= SNAPSHOT DRAF ================= */

  @Column({ type: "numeric", nullable: true })
  snapshot_total_simpanan?: number | null;

  @Column({ type: "numeric", nullable: true })
  snapshot_shu_berjalan?: number | null;

  @Column({ type: "varchar", length: 7, nullable: true })
  snapshot_periode?: string | null; // contoh: 2026-02

  /* ================= HASIL SIMULASI ================= */

  @Column({ type: "numeric", nullable: true })
  estimasi_shu_final?: number | null;

  @Column({ type: "numeric", nullable: true })
  estimasi_dampak_shu?: number | null;

  /* ================= AUDIT ================= */

  @Column({ type: "uuid", nullable: true })
  created_by?: string | null;

  @CreateDateColumn()
  created_at: Date;

  @Column({
    type: "varchar",
    length: 100,
    nullable: true,
  })
  alasan?: string | null;

  @Column({
    type: "varchar",
    length: 20,
    default: StatusApprovalMutasi.DRAFT,
  })
  status_approval: StatusApprovalMutasi;

  @Column({ type: "int", nullable: true })
  approval_id?: number | null;

  @Column({
    type: "varchar",
    length: 20,
    default: "manual",
  })
  sumber_mutasi: string;

  @Column({ length: 50, unique: true })
  nomor_mutasi: string;
}
