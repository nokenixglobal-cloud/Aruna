// apps/api/src/marketplace/product-recommendation/entities/product-recommendation-settings.entity.ts

import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({
  schema: 'marketplace',
  name: 'product_recommendation_settings',
})
export class ProductRecommendationSettingsEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  code: string;

  @Column({
    type: 'varchar',
    length: 50,
    default: 'SIMILAR',
  })
  recommendation_type: string;

  @Column({ type: 'integer', default: 8 })
  item_limit: number;

  @Column({ type: 'integer', default: 0 })
  sort_order: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  config: Record<string, any>;

  @CreateDateColumn({ type: 'timestamp without time zone' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp without time zone' })
  updated_at: Date;
}