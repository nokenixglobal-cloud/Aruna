//=============================================================================================
// D:\aruna\apps\api\src\marketplace\brand-configuration\entities\brand-configuration.entity.ts
//=============================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({ schema: "production", name: "brand_configuration" })
export class BrandConfiguration {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid", nullable: true })
  tenant_id: string | null;

  @Column({ type: "uuid", nullable: true })
  unit_uuid: string | null;

  @Column({ type: "uuid" })
  brand_id: string;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @CreateDateColumn({ type: "timestamp" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updated_at: Date;

  @Column({ type: "timestamp", nullable: true })
  deleted_at: Date | null;
}