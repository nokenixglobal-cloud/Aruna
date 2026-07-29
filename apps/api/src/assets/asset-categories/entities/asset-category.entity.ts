//======================================================================
// D:\aruna\apps\api\src\assets\asset-categories\entities\asset-category.entity.ts
//======================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({ schema: "assets", name: "asset_categories" })
export class AssetCategory {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  company_id: string;

  @Column({ length: 150 })
  name: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ type: "int", nullable: true })
  default_useful_life: number;

  @Column({ length: 30, nullable: true })
  default_depreciation_method: string;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

}