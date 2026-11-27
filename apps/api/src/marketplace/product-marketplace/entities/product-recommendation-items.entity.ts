// ======================================================
// apps/api/src/marketplace/product-recommendation/entities/product-recommendation-items.entity.ts
// ======================================================

import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ProductRecommendationSettingsEntity } from './product-recommendation-settings.entity';

export type ProductRecommendationSource =
  | 'PRODUCT'
  | 'ASSEMBLED';

@Entity({
  schema: 'marketplace',
  name: 'product_recommendation_items',
})
export class ProductRecommendationItemsEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'uuid',
  })
  recommendation_setting_id: string;

  @ManyToOne(
    () => ProductRecommendationSettingsEntity,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn({
    name: 'recommendation_setting_id',
  })
  recommendation_setting: ProductRecommendationSettingsEntity;

  @Column({
    type: 'uuid',
  })
  product_id: string;

  @Column({
    type: 'varchar',
    length: 30,
    default: 'PRODUCT',
  })
  product_source: ProductRecommendationSource;

  @Column({
    type: 'integer',
    default: 0,
  })
  sort_order: number;

  @Column({
    type: 'boolean',
    default: true,
  })
  is_active: boolean;

  @CreateDateColumn({
    type: 'timestamp without time zone',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp without time zone',
  })
  updated_at: Date;
}