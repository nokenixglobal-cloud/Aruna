//=========================================================================================
// D:\aruna\apps\api\src\assets\asset-condition-history\entities\asset-condition-history.entity.ts
//=========================================================================================

import {
  Entity, Column, PrimaryGeneratedColumn,
  CreateDateColumn, UpdateDateColumn
} from "typeorm";

@Entity("asset_condition_history", { schema: "assets" })
export class AssetConditionHistory {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  company_id: string;

  @Column("uuid")
  asset_id: string;

  @Column("uuid")
  kondisi_id: string;

  @Column({ type: "date" })
  tanggal: string;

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