//==============================================================
// apps/api/src/core/menu-company-type/entities/menu-company-type.entity.ts
//==============================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";

import { MenuEntity } from "../../base-menus/entities/menu.entity";

@Entity({
  schema: "core",
  name: "menu_company_types",
})
export class MenuCompanyTypeEntity {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    type: "uuid",
  })
  menu_id: string;

  @Column({
    type: "varchar",
    length: 30,
  })
  company_type_kode: string;

  @CreateDateColumn({
    type: "timestamp",
  })
  created_at: Date;

  @ManyToOne(
    () => MenuEntity,
    {
      onDelete: "CASCADE",
    },
  )
  @JoinColumn({
    name: "menu_id",
  })
  menu?: MenuEntity;

}