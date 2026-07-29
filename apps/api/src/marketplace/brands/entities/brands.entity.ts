//===================================================================
// D:\aruna\apps\api\src\marketplace\brands\entities\brands.entity.ts
//===================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

export enum BrandScope {
  SYSTEM = "system",
  UNIT = "unit",
}

@Index(
  "uq_brands_name_scope_unit",
  ["name", "scope", "unit_uuid"],
  { unique: true }
)
@Index(
  "uq_brands_kode_scope_unit",
  ["kode", "scope", "unit_uuid"],
  { unique: true }
)
@Entity({ schema: "inventory", name: "brands" })
export class BrandsEntity {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 50, nullable: true })
  kode?: string;

  @Column({ length: 255 })
  name: string;

  @Column({
    type: "enum",
    enum: BrandScope,
    default: BrandScope.SYSTEM,
  })
  scope: BrandScope;

  @Column({ type: "uuid", nullable: true })
  unit_uuid?: string | null;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}