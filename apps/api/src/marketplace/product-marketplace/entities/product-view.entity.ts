// ======================================================
// apps/api/src/marketplace/product-recommendation/entities/product-view.entity.ts
// ======================================================

import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

export type ProductViewSource =
  | 'PRODUCT'
  | 'ASSEMBLED';

@Entity({
  schema: 'marketplace',
  name: 'product_views',
})
export class ProductViewEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  product_id: string;

  @Column({
    type: 'varchar',
    length: 30,
    default: 'PRODUCT',
  })
  product_source: ProductViewSource;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  user_id: string | null;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  session_id: string | null;

  @CreateDateColumn({
    type: 'timestamp without time zone',
    name: 'viewed_at',
  })
  viewed_at: Date;
}