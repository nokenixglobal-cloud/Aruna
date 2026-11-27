//=====================================================================
// apps/api/src/system/supporters/entities/system-supporters.entity.ts
//=====================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({
  schema: "system",
  name: "system_supporters",
})
export class SystemSupporterEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    type: "varchar",
    length: 100,
    unique: true,
  })
  code: string;

  @Column({
    type: "varchar",
    length: 255,
  })
  name: string;

  @Column({
    type: "text",
    nullable: true,
  })
  description: string | null;

  @Column({
    type: "text",
    nullable: true,
  })
  logo_url: string | null;

  @Column({
    type: "varchar",
    length: 255,
    nullable: true,
  })
  website: string | null;

  // NULL = organisasi nasional, misalnya KADIN Indonesia.
  // Terisi untuk KADIN tingkat provinsi.
  @Column({
    type: "varchar",
    length: 10,
    nullable: true,
  })
  provinsi_id: string | null;

  @Column({
    type: "integer",
    default: 0,
  })
  sort_order: number;

  @Column({
    type: "boolean",
    default: true,
  })
  is_active: boolean;

  @CreateDateColumn({
    type: "timestamptz",
  })
  created_at: Date;

  @UpdateDateColumn({
    type: "timestamptz",
  })
  updated_at: Date;
}