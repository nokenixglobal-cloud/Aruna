//==============================================================================
// D:\aruna\apps\api\src\sales\sales.voucher\entities\voucher-code.entity.ts
//==============================================================================

import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { VoucherTemplate } from './voucher-template.entity';

@Entity('voucher_codes', { schema: 'sales' })
export class VoucherCode {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  template_id: string;

  @ManyToOne(() => VoucherTemplate)
  @JoinColumn({ name: 'template_id' })
  template: VoucherTemplate;

  @Column({ length: 50, unique: true })
  code: string;

  @Column({ default: 0 })
  total_used: number;

  @Column({ default: true })
  is_active: boolean;

  @Column({ default: false })
  is_deleted: boolean;

  @Column({ default: false })
  is_redeemed: boolean;

  @Column({ type: 'timestamp', nullable: true })
  redeemed_at: Date;
}
