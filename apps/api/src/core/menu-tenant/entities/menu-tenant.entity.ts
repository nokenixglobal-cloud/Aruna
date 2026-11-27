//====================================================
// apps\api\src\core\menu-tenant\entities\menu-tenant.entity.ts
//====================================================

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
   MENU TENANT
===================================================== */

@Entity({
  schema: "core",
  name: "menu_tenant",
})
export class MenuTenantEntity {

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