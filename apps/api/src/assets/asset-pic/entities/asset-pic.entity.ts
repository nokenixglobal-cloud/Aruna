//===================================================================
// D:\aruna\apps\api\src\assets\asset-pic\entities\asset-pic.entity.ts
//===================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";

import { CompanyAssets } from "../../company-assets/entities/company-assets.entity";
import { Manpower } from "../../../company-hrd/manpower/entities/manpower.entity";
import { AssetLocation } from "../../asset-locations/entities/asset-location.entity";

@Entity({ schema: "assets", name: "assets_pic" })
@Index(["asset_id", "is_active"])
export class AssetPic {

  /* =========================================================
     PRIMARY KEY
  ========================================================= */

  @PrimaryGeneratedColumn("uuid")
  id: string;

  /* =========================================================
     COMPANY
  ========================================================= */

  @Index()
  @Column({ type: "uuid" })
  company_id: string;

  /* =========================================================
     ASSET
  ========================================================= */

  @Index()
  @Column({ type: "uuid" })
  asset_id: string;

  @ManyToOne(() => CompanyAssets, { onDelete: "CASCADE" })
  @JoinColumn({ name: "asset_id" })
  asset: CompanyAssets;

  /* =========================================================
     MANPOWER (PIC)
  ========================================================= */

  @Index()
  @Column({ type: "uuid" })
  manpower_id: string;

	@ManyToOne(() => Manpower, { onDelete: "RESTRICT" })
	@JoinColumn({ name: "manpower_id" })
	manpower: Manpower;

  /* =========================================================
     LOKASI PENUGASAN
  ========================================================= */

	@Index()
	@Column({ type: "uuid", nullable: true })
	location_id?: string;

	@ManyToOne(() => AssetLocation, { onDelete: "SET NULL" })
	@JoinColumn({ name: "location_id" })
	location?: AssetLocation;

  /* =========================================================
     KETERANGAN
  ========================================================= */

  @Column({ type: "text", nullable: true })
  keterangan?: string;

  /* =========================================================
     PERIODE PENUGASAN
  ========================================================= */

	@Column({ type: "date" })
	tanggal_mulai: Date;

  @Column({ type: "date", nullable: true })
  tanggal_selesai?: Date;

  /* =========================================================
     STATUS
  ========================================================= */

  @Column({ default: true })
  is_active: boolean;

  /* =========================================================
     TIMESTAMP
  ========================================================= */

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
	
	/* =========================================================
		DOKUMENTASI SERAH TERIMA
	========================================================= */

	@Column("text", { array: true, nullable: true })
	foto?: string[];

	@Column("text", { array: true, nullable: true })
	dokumen?: string[];

}