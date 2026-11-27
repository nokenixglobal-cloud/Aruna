//=======================================================================
// apps/api/src/master/master-product-types/entities/product-type.entity.ts
//=======================================================================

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
  "uq_master_product_types_code",
  ["code"],
  { unique: true },
)
@Index(
  "uq_master_product_types_name_category",
  ["product_category_id", "name"],
  { unique: true },
)
@Entity({
  name: "product_types",
  schema: "master",
})
export class ProductTypeEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  // 🔗 RELASI KE MASTER CATEGORY

  @Column({
    type: "uuid",
  })
  product_category_id: string;

  // 🆔 IDENTITAS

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
    type: "boolean",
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

