//============================================================
// D:\aruna\apps\api\src\events\event\entities\event.entity.ts
//============================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from "typeorm";
import { EventCategory } from "./event-category.entity";
import { VoucherTemplate } from "../../../sales/sales.voucher/entities/voucher-template.entity";

@Entity({ name: "events", schema: "events" })
export class Event {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({ type: "text", nullable: true })
  banner_url?: string;

  @Column({ length: 150 })
  province: string;

  @Column({ length: 150 })
  city: string;

  @Column({ type: "text" })
  location: string;

  @Column()
  start_date: Date;

  @Column()
  end_date: Date;

  @Column({ default: "draft" })
  status: string;

  @Column({ default: "pending" })
  approval_status: string;

  @Column({ default: "public" })
  visibility: string;

  @Column({ nullable: true })
  capacity?: number;

  @Column({ default: false })
  is_paid_event: boolean;

  @Column({ nullable: true })
  published_at?: Date;

  @Column({ nullable: true })
  organizer_user_id?: string;

  @Column({ nullable: true })
  organizer_company_id?: string;

  // ==============================
  // RELATION → CATEGORY
  // ==============================
  @ManyToOne(() => EventCategory)
  @JoinColumn({ name: "category_id" })
  category: EventCategory;

  // ==============================
  // RELATION → VOUCHER TEMPLATES 🔥
  // ==============================
  @OneToMany(() => VoucherTemplate, (voucher) => voucher.event)
  voucher_templates: VoucherTemplate[];

  // ==============================
  // TIMESTAMP
  // ==============================
  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
