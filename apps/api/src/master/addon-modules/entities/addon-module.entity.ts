//======================================================
// apps/api/src/master/addon-modules/entities/addon-module.entity.ts
//======================================================

import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({
  schema: "master",
  name: "addon_modules",
})
export class AddonModuleEntity {

  @PrimaryGeneratedColumn("uuid")
  id!: string;


  @Column({
    type: "varchar",
    length: 50,
    unique: true,
  })
  kode!: string;


  @Column({
    type: "varchar",
    length: 150,
  })
  nama!: string;


  @Column({
    type: "text",
    nullable: true,
  })
  description!: string | null;


  @Column({
    type: "varchar",
    length: 100,
    nullable: true,
  })
  icon!: string | null;


  @Column({
    type: "varchar",
    length: 100,
    unique: true,
    nullable: true,
  })
  module_key!: string | null;


  @Column({
    type: "boolean",
    default: true,
  })
  is_active!: boolean;


  @CreateDateColumn({
    type: "timestamptz",
    name: "created_at",
    nullable: true,
  })
  created_at!: Date;


  @UpdateDateColumn({
    type: "timestamptz",
    name: "updated_at",
    nullable: true,
  })
  updated_at!: Date;
}