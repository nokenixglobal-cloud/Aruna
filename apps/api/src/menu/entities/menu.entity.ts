//===================================================
// D:\aruna\apps\api\src\menu\entities\menu.entity.ts
//===================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

@Entity({ schema: 'core', name: 'menus' })
export class Menu {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  parent_id: string | null;

  @Column({ length: 150 })
  label: string;

  @Column({ length: 150, unique: true })
  key: string;

  @Column({ length: 150, unique: true })
  permission_key: string;

  @Column({ length: 255, nullable: true })
  route: string;

  @Column({ length: 100, nullable: true })
  icon: string;

  @Column({ default: 0 })
  level: number;

  @Column({ length: 100, default: 'base' })
  module: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  company_type_kode?: string | null;  

  @Column({ default: false })
  is_base_menu: boolean;

  @Column({ default: true })
  is_visible: boolean;

  @Column({ default: true })
  is_active: boolean;

  @Column({ default: 0 })
  order_number: number;
  
	@Column({ type: 'varchar', length: 50, default: 'main' })
	group_name: string;  
}