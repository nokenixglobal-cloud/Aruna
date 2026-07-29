// ========================================================================
// D:\aruna\apps\api\src\system\settings\pricing\entities\pricing.entity.ts
// ========================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ schema: 'operations', name: 'pricing_bidang_usaha' })
export class PricingBidangUsaha {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  bidang_usaha_kode: string;

  @Column({ type: 'int' })
  price: number;

  @Column({ type: 'int', default: 0 })
  discount_rp: number;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  discount_pct: number;

  @Column({ type: 'int', default: 0 })
  final_price: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updated_at: Date;
}
