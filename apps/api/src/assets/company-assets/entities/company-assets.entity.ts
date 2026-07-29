//======================================================================
// D:\aruna\apps\api\src\assets\company-assets\entities\company-assets.entity.ts
//======================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from "typeorm";

import { AssetCategory } from "../../asset-categories/entities/asset-category.entity";
import { AssetCondition } from "../../asset-conditions/entities/asset-condition.entity";
import { AssetStatus } from "../../asset-status/entities/asset-status.entity";
import { AssetLocation } from "../../asset-locations/entities/asset-location.entity";
import { AssetPic } from "../../asset-pic/entities/asset-pic.entity";

import { Manpower } from "../../../company-hrd/manpower/entities/manpower.entity";

@Entity({ schema: "assets", name: "company_assets" })

@Index("idx_assets_company", ["company_id"])
@Index("idx_assets_category", ["kategori_id"])
@Index("idx_assets_condition", ["kondisi_id"])
@Index("idx_assets_status", ["status_id"])
@Index("idx_assets_pic_manpower", ["pic_manpower_id"])

export class CompanyAssets {

  /* =========================================================
     PRIMARY
  ========================================================= */

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  company_id: string;

  /* =========================================================
     DATA DASAR
  ========================================================= */

  @Column({ type: "varchar", length: 255 })
  nama_aset: string;

  /* =========================================================
     KATEGORI
  ========================================================= */

  @Column("uuid")
  kategori_id: string;

  @ManyToOne(() => AssetCategory, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "kategori_id" })
  kategori: AssetCategory;

  /* =========================================================
     KONDISI
  ========================================================= */

  @Column("uuid", { nullable: true })
  kondisi_id?: string;

  @ManyToOne(() => AssetCondition, { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "kondisi_id" })
  kondisi?: AssetCondition;

  /* =========================================================
     STATUS
  ========================================================= */

  @Column("uuid", { nullable: true })
  status_id?: string;

  @ManyToOne(() => AssetStatus, { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "status_id" })
  status?: AssetStatus;

  /* =========================================================
     JUMLAH & SATUAN
  ========================================================= */

  @Column({ type: "int", default: 1 })
  jumlah: number;

  @Column({ type: "varchar", length: 50, nullable: true })
  satuan?: string;

  /* =========================================================
     PIC MANPOWER
  ========================================================= */

  @Column("uuid", { nullable: true })
  pic_manpower_id?: string;

  @ManyToOne(() => Manpower, { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "pic_manpower_id" })
  pic_manpower?: Manpower;

   /* =========================================================
      RIWAYAT PIC ASET
   ========================================================= */

   @OneToMany(() => AssetPic, (pa) => pa.asset)
   asset_pic?: AssetPic[];
   
  /* =========================================================
     TANGGAL
  ========================================================= */

  @Column({ type: "date", nullable: true })
  tanggal_perolehan?: Date;

  @Column({ type: "date", nullable: true })
  tanggal_mulai_sewa?: Date;

  @Column({ type: "date", nullable: true })
  tanggal_akhir_sewa?: Date;

  /* =========================================================
     TIPE ASET
  ========================================================= */

  @Column({ type: "varchar", length: 20, default: "milik" })
  tipe_aset: string;

	@Column({ type: "varchar", length: 20, nullable: true })
	ownership_type?: string;  
	
  /* =========================================================
     NILAI ASET
  ========================================================= */

  @Column({ type: "numeric", precision: 18, scale: 2, default: 0 })
  nilai_perolehan: string;

  @Column({ type: "int", nullable: true })
  masa_manfaat?: number;

  @Column({ type: "numeric", precision: 18, scale: 2, default: 0 })
  nilai_residu: string;

  @Column({ type: "varchar", length: 50, default: "garis_lurus" })
  metode_depresiasi: string;

  /* =========================================================
     PENEMPATAN
  ========================================================= */

   @Column({ type: "uuid", nullable: true })
   location_id?: string;

   @ManyToOne(() => AssetLocation, { nullable: true })
   @JoinColumn({ name: "location_id" })
   location?: AssetLocation;

  /* =========================================================
     FILE
  ========================================================= */

  @Column({ type: "jsonb", default: () => "'[]'" })
  foto: string[];

  @Column({ type: "jsonb", default: () => "'[]'" })
  dokumen: string[];

	/* =========================================================
		KETERANGAN
	========================================================= */

	@Column({ type: "text", nullable: true })
	keterangan?: string;

  /* =========================================================
     AUDIT
  ========================================================= */

  @Column({ type: "uuid", nullable: true })
  created_by?: string;

  @Column({ type: "uuid", nullable: true })
  updated_by?: string;

  @CreateDateColumn({ type: "timestamp" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updated_at: Date;

}