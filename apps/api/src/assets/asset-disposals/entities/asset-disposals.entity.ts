//===========================================================================
// D:\aruna\apps\api\src\assets\asset-disposals\entities\asset-disposals.entity.ts
//===========================================================================

import {
  Entity, Column, PrimaryGeneratedColumn,
  CreateDateColumn, UpdateDateColumn
} from "typeorm";

@Entity("asset_disposals", { schema: "assets" })
export class AssetDisposals {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  company_id: string;

  @Column("uuid")
  asset_id: string;

  @Column({ type: "date" })
  tanggal_pengajuan: string;

  @Column({ type: "date", nullable: true })
  tanggal_eksekusi: string | null;

  @Column({ type: "text", nullable: true })
  alasan?: string;

  @Column({ type: "numeric", precision: 18, scale: 2, default: 0 })
  nilai_buku: number;

  @Column({ type: "numeric", precision: 18, scale: 2, default: 0 })
  nilai_sisa: number;

  @Column({ type: "varchar", length: 20, default: "pending" })
  status: string;

  @Column({ type: "uuid", nullable: true })
  created_by?: string;

  @Column({ type: "uuid", nullable: true })
  approved_by?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}