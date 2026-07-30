//================================================================
// apps\api\src\system\system-security\menus\entity\menu.entity.ts
//================================================================


import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";

@Entity({ name: "menus", schema: "core" })
export class MenuEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid", { nullable: true })
  parent_id?: string | null;

  @Column({ length: 150 })
  label: string;

  @Column({ length: 150, unique: true })
  key: string;

  @Column({ length: 150, unique: true })
  permission_key: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  route: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  icon: string;

  @Column({ type: "int", default: 0 })
  level: number;

  @Column({ length: 100, default: "base" })
  module: string;

  @Column({ default: false })
  is_base_menu: boolean;

  @Column({ default: true })
  is_visible: boolean;

  @Column({ default: true })
  is_active: boolean;

  @Column({ default: 0 })
  order_number: number;

  @Column({ length: 50, nullable: true, default: "main" })
  group_name?: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  company_type_kode: string | null;

  @ManyToOne(() => MenuEntity, { nullable: true })
  @JoinColumn({ name: "parent_id" })
  parent?: MenuEntity;
}