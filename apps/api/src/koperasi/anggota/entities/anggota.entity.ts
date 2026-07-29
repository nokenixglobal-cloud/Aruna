//==========================================================
// D:\aruna\apps\api\src\koperasi\anggota\entities\anggota.entity.ts
//==========================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

/* ================= ENUM DATABASE LEVEL ================= */

export enum JenisKeanggotaanEnum {
  BIASA = "biasa",
  LUAR_BIASA = "luar_biasa",
  KEHORMATAN = "kehormatan",
}

export enum StatusAnggotaEnum {
  AKTIF = "aktif",
  NONAKTIF = "nonaktif",
  KELUAR = "keluar",
  MENINGGAL = "meninggal",
}

/* ================= ENTITY ================= */

@Entity({ schema: "koperasi", name: "anggota" })
@Index(["nomor_anggota", "company_id"], { unique: true })
export class Anggota {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 50 })
  nomor_anggota: string;

  @Column({ length: 150 })
  nama: string;

  @Column({ length: 25, nullable: true })
  nik?: string;

  @Column({ length: 100, nullable: true })
  tempat_lahir?: string;

  @Column({ type: "date", nullable: true })
  tanggal_lahir?: Date;

  @Column({ length: 10, nullable: true })
  jenis_kelamin?: string;

  @Column({ length: 20, nullable: true })
  no_hp?: string;

  @Column({ length: 150, nullable: true })
  email?: string;

  @Column({ type: "text", nullable: true })
  alamat?: string;

  @Column({ length: 10, nullable: true })
  provinsi_id?: string;

  @Column({ length: 10, nullable: true })
  kabupaten_id?: string;

  @Column({ length: 15, nullable: true })
  kecamatan_id?: string;

  @Column({ length: 15, nullable: true })
  desa_id?: string;

  /* 🔥 ENUM DATABASE */
  @Column({
    type: "enum",
    enum: JenisKeanggotaanEnum,
    default: JenisKeanggotaanEnum.BIASA,
  })
  jenis_keanggotaan: JenisKeanggotaanEnum;

  @Column({
    type: "enum",
    enum: StatusAnggotaEnum,
    default: StatusAnggotaEnum.AKTIF,
  })
  status: StatusAnggotaEnum;

  @Column({ default: true })
  hak_shu: boolean;

  @Column({ type: "date" })
  tanggal_gabung: Date;

  /* ================= FILE ================= */

  @Column({ type: "text", nullable: true })
  foto?: string;

  @Column("text", { array: true, nullable: true })
  dokumen_formulir?: string[];

  @Column({ type: "text", nullable: true })
  catatan_admin?: string;

  /* ================= SYSTEM ================= */

  @Column("uuid")
  company_id: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: 'date', nullable: true })
  tanggal_keluar?: Date;
}
