//=====================================================================
// apps/api/src/core/menu_bidang_usaha/entities/menu-bidang-usaha.entity.ts sector_id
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
import { BidangUsahaEntity } from "../../../master/bidang-usaha/entities/bidang-usaha.entity";

@Entity({
  schema: "core",
  name: "menu_bidang_usaha",
})
export class MenuBidangUsahaEntity {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    type: "uuid",
  })
  bidang_usaha_id: string;

  @Column({
    type: "uuid",
  })
  menu_id: string;

  @CreateDateColumn({
    type: "timestamp",
  })
  created_at: Date;

  /* =====================================================
     BIDANG USAHA
  ===================================================== */

  @ManyToOne(
    () => BidangUsahaEntity,
    {
      eager: true,
      onDelete: "CASCADE",
    },
  )
  @JoinColumn({
    name: "bidang_usaha_id",
    referencedColumnName: "id",
  })
  bidangUsaha: BidangUsahaEntity;

  /* =====================================================
     MENU
  ===================================================== */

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