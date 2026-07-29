//===================================================================================
// D:\aruna\apps\api\src\company-units\unit-settings\entities\pos-pricing-settings.entity.ts
//===================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity({ schema: 'settings', name: 'pos_pricing_settings' })
@Index(['unit_id'], { unique: true })
export class PosPricingSettingsEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // FK → companies.company_units.unit_uuid
  @Column({ type: 'uuid' })
  unit_id: string;

  // ================= TAX =================
  @Column({ type: 'boolean', default: true })
  is_tax_enabled: boolean;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  tax_rate: number;

  // ================= SERVICE =================
  @Column({ type: 'boolean', default: false })
  is_service_enabled: boolean;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  service_rate: number;

  // ================= DISCOUNT =================
  @Column({ type: 'boolean', default: true })
  is_discount_enabled: boolean;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  default_discount: number;

  // ================= AUDIT =================
  @CreateDateColumn({ type: 'timestamp with time zone' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updated_at: Date;
}