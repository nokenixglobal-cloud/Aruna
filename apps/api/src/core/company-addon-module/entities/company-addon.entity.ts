//=======================================================
// apps/api/src/core/company-addon-module/entities/company-addon.entity.ts
//=======================================================

import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({
  schema: 'companies',
  name: 'company_addon_modules',
})
export class CompanyAddonEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    type: 'uuid',
    name: 'company_id',
  })
  company_id!: string;

  @Column({
    type: 'uuid',
    name: 'addon_module_id',
  })
  addon_module_id!: string;

  @Column({
    type: 'boolean',
    default: true,
  })
  is_active!: boolean;

  @Column({ type: 'varchar', length: 20, nullable: true, name: 'subscription_billing_cycle' })
  subscription_billing_cycle!: string | null;

  @Column({ type: 'timestamptz', nullable: true, name: 'subscription_started_at' })
  subscription_started_at!: Date | null;

  @Column({ type: 'numeric', precision: 14, scale: 2, nullable: true, name: 'subscription_amount' })
  subscription_amount!: string | null;

  @Column({ type: 'timestamptz', nullable: true, name: 'payment_due_at' })
  payment_due_at!: Date | null;

  @Column({ type: 'timestamptz', nullable: true, name: 'deactivated_at' })
  deactivated_at!: Date | null;

  @CreateDateColumn({
    type: 'timestamptz',
    name: 'created_at',
  })
  created_at!: Date;

  @UpdateDateColumn({
    type: 'timestamptz',
    name: 'updated_at',
  })
  updated_at!: Date;
}
