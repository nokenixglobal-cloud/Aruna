//==============================================================
// D:\aruna\apps\api\src\notifications\entities\notification.entity.ts
//==============================================================

import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn
} from "typeorm";

@Entity({ schema: "core", name: "notifications" })
export class Notification {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  user_id: string;

  @Column({ nullable: true })
  tenant_id: string;

  @Column({ length: 200 })
  title: string;

  @Column("text")
  message: string;

  @Column({ length: 50 })
  type: string;

  @Column({ nullable: true })
  ref_id: string;

  @Column({ nullable: true })
  ref_type: string;

  @Column({ nullable: true })
  url: string;

  @Column({ default: false })
  is_read: boolean;

  @CreateDateColumn()
  created_at: Date;
}
