//=========================================================================================
// D:\aruna\apps\api\src\assets\asset-location-history\entities\asset-location-history.entity.ts
//=========================================================================================

import {
  Entity, Column, PrimaryGeneratedColumn,
  CreateDateColumn, UpdateDateColumn
} from "typeorm";

@Entity("asset_location_history", { schema: "assets" })
export class AssetLocationHistory {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  company_id: string;

  @Column("uuid")
  asset_id: string;

  @Column("uuid")
  location_id: string;

  @Column({ type: "date" })
  tanggal_mulai: string;

  @Column({ type: "date", nullable: true })
  tanggal_selesai: string | null;

  @Column({ type: "text", nullable: true })
  keterangan?: string;

  @Column({ type: "uuid", nullable: true })
  created_by?: string;

  @Column({ type: "uuid", nullable: true })
  updated_by?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}