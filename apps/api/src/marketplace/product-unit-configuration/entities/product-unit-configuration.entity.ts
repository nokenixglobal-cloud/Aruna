//===========================================================================================================
// D:\aruna\apps\api\src\marketplace\product-unit-configuration\entities\product-unit-configuration.entity.ts
//===========================================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity({
  schema: 'production',
  name: 'product_unit_configuration',
})
export class ProductUnitConfigurationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column('uuid', { nullable: true })
  tenant_id: string | null;

  @Index()
  @Column('uuid')
  unit_uuid: string;

  @Index()
  @Column('uuid')
  product_unit_id: string;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at: Date | null;
}