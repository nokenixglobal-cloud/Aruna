//================================================================================
// apps/api/src/master/master-brands/entities/brand.entity.ts
//================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

@Entity({
  schema: "master",
  name: "brands",
})
@Index(
  "uq_master_brands_name",
  ["name"],
  { unique: true },
)
export class BrandEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    type: "varchar",
    length: 255,
  })
  name: string;

  @Column({
    type: "varchar",
    length: 50,
    nullable: true,
  })
  kode: string | null;

  @Column({
    type: "text",
    nullable: true,
  })
  description: string | null;

  @Column({
    type: "boolean",
    default: true,
  })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({
    type: "uuid",
    nullable: true,
  })
  created_by: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  updated_by: string | null;
}