//============================================================
// apps/api/src/company-units/entities/company-units.entity.ts
//============================================================

import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
  ManyToMany,
  JoinTable,
} from "typeorm";

import { BidangUsahaEntity } from "../../system/onboarding/tenant-identity/entities/bidang-usaha.entity";
import { CashAccountEntity } from "../../company/accounting/cash-accounts/entities/cash-account.entity";
import { PaymentMethod } from "../../company/accounting/accounting-setting/entities/payment-method.entity";
import { Provinsi } from "../../wilayah/entities/provinsi.entity";
import { Kabupaten } from "../../wilayah/entities/kabupaten.entity";
import { Kecamatan } from "../../wilayah/entities/kecamatan.entity";
import { Desa } from "../../wilayah/entities/desa.entity";

@Entity({
  name: "company_units",
  schema: "companies",
})
export class CompanyUnitEntity {
  // ============================================================
  // PRIMARY KEY
  // ============================================================

  @PrimaryColumn("uuid", {
    name: "unit_uuid",
  })
  unit_uuid: string;

  // ============================================================
  // BASIC
  // ============================================================

  @Column("uuid", {
    name: "company_id",
  })
  company_id: string;

  @Column("uuid", {
    name: "user_id",
    nullable: true,
  })
  user_id: string | null;

  @Column({
    name: "unit_name",
    type: "varchar",
    length: 255,
    nullable: true,
  })
  unit_name: string | null;

  @Column({
    name: "slug",
    type: "varchar",
    length: 255,
    nullable: true,
  })
  slug: string | null;

  // ============================================================
  // IDENTITAS
  // ============================================================

  @Column({
    name: "tagline",
    type: "varchar",
    length: 255,
    nullable: true,
  })
  tagline: string | null;

  @Column({
    name: "description",
    type: "text",
    nullable: true,
  })
  description: string | null;

  @Column({
    name: "unit_address",
    type: "text",
    nullable: true,
  })
  unit_address: string | null;

  @Column({
    name: "unit_logo",
    type: "text",
    nullable: true,
  })
  unit_logo: string | null;

  @Column({
    name: "banner",
    type: "text",
    nullable: true,
  })
  banner: string | null;

  @Column({
    name: "jam_buka",
    type: "time",
    nullable: true,
  })
  jam_buka: string | null;

  @Column({
    name: "jam_tutup",
    type: "time",
    nullable: true,
  })
  jam_tutup: string | null;

  @Column({
    name: "is_active",
    type: "boolean",
    default: true,
  })
  is_active: boolean;

  // ============================================================
  // WILAYAH
  // ============================================================

  @Column({
    name: "provinsi_id",
    type: "varchar",
    nullable: true,
  })
  provinsi_id: string | null;

  @Column({
    name: "kabupaten_id",
    type: "varchar",
    nullable: true,
  })
  kabupaten_id: string | null;

  @Column({
    name: "kecamatan_id",
    type: "varchar",
    nullable: true,
  })
  kecamatan_id: string | null;

  @Column({
    name: "desa_id",
    type: "varchar",
    nullable: true,
  })
  desa_id: string | null;

  @Column({ name: "shipping_postal_code", type: "varchar", length: 10, nullable: true })
  shipping_postal_code: string | null;

  @Column({ name: "shipping_latitude", type: "numeric", precision: 10, scale: 7, nullable: true })
  shipping_latitude: number | null;

  @Column({ name: "shipping_longitude", type: "numeric", precision: 10, scale: 7, nullable: true })
  shipping_longitude: number | null;

  // ============================================================
  // KONTAK
  // ============================================================

  @Column({
    name: "telepon",
    type: "varchar",
    length: 50,
    nullable: true,
  })
  telepon: string | null;

  @Column({
    name: "email",
    type: "varchar",
    length: 150,
    nullable: true,
  })
  email: string | null;

  // ============================================================
  // SOSIAL MEDIA
  // ============================================================

  @Column({
    name: "facebook",
    type: "varchar",
    length: 150,
    nullable: true,
  })
  facebook: string | null;

  @Column({
    name: "instagram",
    type: "varchar",
    length: 150,
    nullable: true,
  })
  instagram: string | null;

  @Column({
    name: "tiktok",
    type: "varchar",
    length: 150,
    nullable: true,
  })
  tiktok: string | null;

  // ============================================================
  // BIDANG USAHA
  //
  // companies.company_units.bidang_usaha_id
  //             ↓
  // master.bidang_usaha.id
  //
  // KEDUANYA UUID.
  // Tidak menggunakan sector_uuid.
  // ============================================================

  @Column({
    name: "bidang_usaha_id",
    type: "uuid",
    nullable: true,
  })
  bidang_usaha_id: string | null;

  @ManyToOne(
    () => BidangUsahaEntity,
    {
      nullable: true,
      onDelete: "SET NULL",
    },
  )
  @JoinColumn({
    name: "bidang_usaha_id",
    referencedColumnName: "id",
  })
  bidang_usaha: BidangUsahaEntity | null;

  // ============================================================
  // RELASI WILAYAH
  // ============================================================

  @ManyToOne(
    () => Provinsi,
    {
      nullable: true,
    },
  )
  @JoinColumn({
    name: "provinsi_id",
    referencedColumnName: "id",
  })
  provinsi: Provinsi | null;

  @ManyToOne(
    () => Kabupaten,
    {
      nullable: true,
    },
  )
  @JoinColumn({
    name: "kabupaten_id",
    referencedColumnName: "id",
  })
  kabupaten: Kabupaten | null;

  @ManyToOne(
    () => Kecamatan,
    {
      nullable: true,
    },
  )
  @JoinColumn({
    name: "kecamatan_id",
    referencedColumnName: "id",
  })
  kecamatan: Kecamatan | null;

  @ManyToOne(
    () => Desa,
    {
      nullable: true,
    },
  )
  @JoinColumn({
    name: "desa_id",
    referencedColumnName: "id",
  })
  desa: Desa | null;

  // ============================================================
  // BANK LEGACY / BASIC BANK INFO
  //
  // Kolom ini memang masih ada di companies.company_units.
  // ============================================================

  @Column({
    name: "bank_name",
    type: "varchar",
    length: 150,
    nullable: true,
  })
  bank_name: string | null;

  @Column({
    name: "bank_account",
    type: "varchar",
    length: 100,
    nullable: true,
  })
  bank_account: string | null;

  @Column({
    name: "bank_holder",
    type: "varchar",
    length: 150,
    nullable: true,
  })
  bank_holder: string | null;

  // ============================================================
  // IDENTITY
  // ============================================================

  @Column({
    name: "is_identity_final",
    type: "boolean",
    default: false,
  })
  is_identity_final: boolean;

  @Column({
    name: "identity_locked_at",
    type: "timestamp",
    nullable: true,
  })
  identity_locked_at: Date | null;

  // ============================================================
  // AKUN BANK
  // ============================================================

  @ManyToMany(
    () => CashAccountEntity,
    {
      nullable: true,
    },
  )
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
  bank_accounts: CashAccountEntity[];

  // ============================================================
  // METODE PEMBAYARAN
  // ============================================================

  @ManyToMany(
    () => PaymentMethod,
    {
      nullable: true,
      cascade: false,
      eager: false,
    },
  )
  @JoinTable({
    name: "company_unit_payment_methods",
    schema: "companies",

    joinColumn: {
      name: "unit_uuid",
      referencedColumnName: "unit_uuid",
      foreignKeyConstraintName:
        "fk_company_unit_payment_methods_unit",
    },

    inverseJoinColumn: {
      name: "payment_method_id",
      referencedColumnName: "id",
      foreignKeyConstraintName:
        "fk_company_unit_payment_methods_payment_method",
    },
  })
  payment_methods: PaymentMethod[];

  // ============================================================
  // META
  // ============================================================

  @Column({
    name: "created_at",
    type: "timestamp",
    nullable: true,
    default: () => "now()",
  })
  created_at: Date | null;

  @Column({
    name: "updated_at",
    type: "timestamp",
    nullable: true,
    default: () => "CURRENT_TIMESTAMP",
  })
  updated_at: Date | null;
}
