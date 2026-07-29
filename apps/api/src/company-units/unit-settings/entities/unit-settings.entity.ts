//===================================================================================
// D:\aruna\apps\api\src\company-units\unit-settings\entities\unit-settings.entity.ts
//===================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToOne,
  JoinColumn,
} from 'typeorm';

// ✅ TAMBAHAN
import { PosPricingSettingsEntity } from './pos-pricing-settings.entity';

@Entity({ schema: 'companies', name: 'company_unit_settings' })
@Index(['unit_uuid'], { unique: true })
export class UnitSettingsEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // FK → companies.company_units.unit_uuid
  @Column({ type: 'uuid' })
  unit_uuid: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  display_name?: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'text', nullable: true })
  logo?: string;

  @Column({ type: 'text', nullable: true })
  banner?: string;

  @Column({ type: 'boolean', default: true })
  is_published: boolean;

  @Column({ type: 'jsonb', default: () => `'{}'::jsonb` })
  settings: Record<string, any>;

  // =====================================================
  // 🔥 RELASI POS PRICING
  // =====================================================
  @OneToOne(() => PosPricingSettingsEntity, { cascade: true })
  @JoinColumn({ name: 'unit_uuid', referencedColumnName: 'unit_id' })
  pos_pricing?: PosPricingSettingsEntity;

  @CreateDateColumn({ type: 'timestamp without time zone' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp without time zone' })
  updated_at: Date;
}