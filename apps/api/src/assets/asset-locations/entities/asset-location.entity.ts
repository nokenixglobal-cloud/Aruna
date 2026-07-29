//===============================================================================
// D:\aruna\apps\api\src\assets\asset-locations\entities\asset-location.entity.ts
//===============================================================================


import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

@Entity({ schema: "assets", name: "asset_locations" })
export class AssetLocation {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Index()
  @Column({ type: "uuid", nullable: true })
  company_id: string;

  @Column({ type: "varchar", length: 150 })
  name: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn({ type: "timestamp", default: () => "now()" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamp", default: () => "now()" })
  updated_at: Date;

}