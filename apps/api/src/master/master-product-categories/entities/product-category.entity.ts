//=================================================================================
// apps/api/src/master/master-product-categories/entities/product-category.entity.ts
//=================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Index,
} from "typeorm";

@Index(
  "uq_master_product_categories_code",
  ["code"],
  { unique: true },
)
@Index(
  "uq_master_product_categories_name",
  ["name"],
  { unique: true },
)
@Entity({
  name: "product_categories",
  schema: "master",
})
export class ProductCategoryEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    type: "varchar",
    length: 50,
  })
  code: string;

  @Column({
    type: "varchar",
    length: 100,
  })
  name: string;

  @Column({
    type: "text",
    nullable: true,
  })
  description: string | null;

  @Column({
    type: "varchar",
    length: 100,
    nullable: true,
  })
  icon: string | null;
    
  @Column({
    default: true,
  })
  is_active: boolean;

  @Column({
    type: "integer",
    default: 0,
  })
  sort_order: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn({
    nullable: true,
  })
  deleted_at: Date | null;
}

