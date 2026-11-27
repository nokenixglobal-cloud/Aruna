//=====================================================================
// apps/api/src/core/menu_system/entities/menu-system.entity.ts
//=====================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";

import { MenuEntity } from "../../base-menus/entities/menu.entity";

/* =====================================================
   MENU SYSTEM
===================================================== */

@Entity({
  schema: "core",
  name: "menu_system",
})
export class MenuSystemEntity {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  /* ===================================================
     MENU
  =================================================== */

  @Column({
    type: "uuid",
  })
  menu_id: string;

  /* ===================================================
     CREATED
  =================================================== */

  @CreateDateColumn({
    type: "timestamp",
  })
  created_at: Date;

  /* ===================================================
     RELATION
  =================================================== */

  @ManyToOne(
    () => MenuEntity,
    {
      eager: true,
      onDelete: "CASCADE",
    },
  )
  @JoinColumn({
    name: "menu_id",
  })
  menu: MenuEntity;
}

