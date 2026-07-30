//=================================================================
// apps\api\src\modules\inventory\entities\stock-movement.entity.ts
//=================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity({ name: 'stock_movements' })
export class StockMovement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  warehouse_id: string;

  @Column({ type: 'uuid' })
  product_id: string;

  @Column({ type: 'uuid', nullable: true })
  variant_id?: string | null;

  @Column({ type: 'int', default: 0 })
  quantity: number;

  @Column({ type: 'enum', enum: ['IN', 'OUT'] })
  movement_direction: 'IN' | 'OUT';

  @Column({ type: 'varchar', length: 100 })
  movement_reason: string;

  // 🔥 PENTING: decimal harus ada precision
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  cost_per_unit?: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  total_cost?: number | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}