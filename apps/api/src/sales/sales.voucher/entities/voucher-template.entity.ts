//==============================================================================
// D:\aruna\apps\api\src\sales\sales.voucher\entities\voucher-template.entity.ts
//==============================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Event } from '../../../events/event/entities/event.entity';
import { VoucherCode } from './voucher-code.entity';

@Entity('voucher_templates', { schema: 'sales' })
export class VoucherTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // ==============================
  // RELATION → EVENT
  // ==============================
  @Column('uuid')
  event_id: string;

  @ManyToOne(() => Event, (event) => event.voucher_templates, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'event_id' })
  event: Event;

  // ==============================
  // BASIC INFO
  // ==============================
  @Column({ length: 50 })
  code_prefix: string;

  @Column('int')
  number_start: number;

  @Column('int')
  number_end: number;

  @Column({ length: 20 })
  discount_type: 'percent' | 'amount';

  @Column('numeric', { precision: 12, scale: 2 })
  discount_value: number;

  @Column('numeric', { precision: 12, scale: 2, default: 0 })
  price: number;

  // ==============================
  // USAGE SETTINGS
  // ==============================
  @Column('int', { default: 1 })
  usage_limit: number;

  @Column('int', { default: 1 })
  usage_per_user: number;

  // ==============================
  // VALIDITY
  // ==============================
  @Column('timestamp')
  valid_from: Date;

  @Column('timestamp')
  valid_until: Date;

  @Column({ type: 'text', nullable: true })
  description: string;

  // ==============================
  // STATUS
  // ==============================
  @Column({ default: true })
  is_active: boolean;

  @Column({ default: false })
  is_deleted: boolean;

  // ==============================
  // RELATION → VOUCHER CODES
  // ==============================
  @OneToMany(() => VoucherCode, (code) => code.template)
  codes: VoucherCode[];

  // ==============================
  // TIMESTAMP
  // ==============================
  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
