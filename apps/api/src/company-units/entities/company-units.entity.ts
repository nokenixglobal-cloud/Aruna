//=====================================================================
// D:\aruna\apps\api\src\company-units\entities\company-units.entity.ts
//=====================================================================

import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
  ManyToMany,
  JoinTable,
} from "typeorm";

import { BidangUsahaEntity } from "../../tenant/tenant-identity/entities/bidang-usaha.entity";
import { Account } from "../../company/accounting/accounting-setting/entities/accounts.entity";
import { PaymentMethod } from "../../company/accounting/accounting-setting/entities/payment-method.entity";
import { Provinsi } from "../../wilayah/entities/provinsi.entity";
import { Kabupaten } from "../../wilayah/entities/kabupaten.entity";
import { Kecamatan } from "../../wilayah/entities/kecamatan.entity";
import { Desa } from "../../wilayah/entities/desa.entity";

@Entity({ name: "company_units", schema: "companies" })
export class CompanyUnitEntity {
  @PrimaryColumn("uuid")
  unit_uuid: string;

  // ================= BASIC =================
  @Column("uuid")
  company_id: string;

  @Column()
  unit_name: string;

  // ================= IDENTITAS =================
  @Column({ nullable: true })
  tagline: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  unit_address: string;

  @Column({ nullable: true })
  unit_logo: string;

  @Column({ nullable: true })
  banner: string;

  @Column({ type: "time", nullable: true })
  jam_buka: string;

  @Column({ type: "time", nullable: true })
  jam_tutup: string;

  @Column({ default: true })
  is_active: boolean;

  // ================= WILAYAH =================
  @Column({ nullable: true })
  provinsi_id: string;

  @Column({ nullable: true })
  kabupaten_id: string;

  @Column({ nullable: true })
  kecamatan_id: string;

  @Column({ nullable: true })
  desa_id: string;

  // ================= KONTAK =================
  @Column({ nullable: true })
  telepon: string;

  @Column({ nullable: true })
  email: string;

  // ================= SOSIAL =================
  @Column({ nullable: true })
  facebook: string;

  @Column({ nullable: true })
  instagram: string;

  @Column({ nullable: true })
  tiktok: string;

  // ================= BIDANG USAHA =================
  @Column({ nullable: true })
  bidang_usaha_id: string;

  @ManyToOne(() => BidangUsahaEntity, { nullable: true })
  @JoinColumn({ name: "bidang_usaha_id" })
  bidang_usaha: BidangUsahaEntity;

  // ================= RELASI WILAYAH =================
  @ManyToOne(() => Provinsi, { nullable: true })
  @JoinColumn({ name: "provinsi_id" })
  provinsi: Provinsi;

  @ManyToOne(() => Kabupaten, { nullable: true })
  @JoinColumn({ name: "kabupaten_id" })
  kabupaten: Kabupaten;

  @ManyToOne(() => Kecamatan, { nullable: true })
  @JoinColumn({ name: "kecamatan_id" })
  kecamatan: Kecamatan;

  @ManyToOne(() => Desa, { nullable: true })
  @JoinColumn({ name: "desa_id" })
  desa: Desa;

  // ================= AKUN BANK =================  
  @ManyToMany(() => Account, { nullable: true })
  @JoinTable({
    name: "company_unit_bank_accounts",
    schema: "companies",
    joinColumn: {
      name: "unit_uuid",
      referencedColumnName: "unit_uuid",
    },
    inverseJoinColumn: {
      name: "account_id",
      referencedColumnName: "id",
    },
  })
  bank_accounts: Account[];

  // ================= METODE PEMBAYARAN =================
  @ManyToMany(() => PaymentMethod, {
    nullable: true,
    cascade: false,
    eager: false,
  })
  @JoinTable({
    name: "company_unit_payment_methods",
    schema: "companies",

    joinColumn: {
      name: "unit_uuid",
      referencedColumnName: "unit_uuid",
      foreignKeyConstraintName: "fk_company_unit_payment_methods_unit",
    },

    inverseJoinColumn: {
      name: "payment_method_id",
      referencedColumnName: "id",
      foreignKeyConstraintName:
        "fk_company_unit_payment_methods_payment_method",
    },
  })
  payment_methods: PaymentMethod[];  
  // ================= META =================
  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  created_at: Date;

  @Column({
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP",
    onUpdate: "CURRENT_TIMESTAMP",
  })
  updated_at: Date;
}