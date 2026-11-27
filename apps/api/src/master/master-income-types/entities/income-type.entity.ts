//========================================================================
// apps\api\src\master\master-income-types\entities\income-type.entity.ts
//========================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

import { IncomeCategory } from "../../master-income-categories/entities/income-category.entity";


@Entity({
  schema: "master",
  name: "income_types",
})

@Index(["categoryId", "name"], {
  unique: true,
})

@Index(["categoryId"])

@Index(["isActive"])

export class IncomeType {

  /* =====================================================
     PRIMARY KEY
  ===================================================== */

  @PrimaryGeneratedColumn("uuid")
  id: string;


  /* =====================================================
     CATEGORY REFERENCE
  ===================================================== */

  @Column({
    name: "category_id",
    type: "uuid",
  })
  categoryId: string;


  /* =====================================================
     DATA
  ===================================================== */

  @Column({
    type: "varchar",
    length: 150,
  })
  name: string;


  @Column({
    type: "text",
    nullable: true,
  })
  description: string | null;


  @Column({
    name: "is_active",
    type: "boolean",
    default: true,
  })
  isActive: boolean;


  /* =====================================================
     RELATION
  ===================================================== */

  @ManyToOne(
    () => IncomeCategory,
    (category) => category.types,
    {
      nullable: false,
      onDelete: "CASCADE",
    },
  )

  @JoinColumn({
    name: "category_id",
  })

  category: IncomeCategory;


  /* =====================================================
     TIMESTAMP
  ===================================================== */

  @CreateDateColumn({
    name: "created_at",
  })
  createdAt: Date;


  @UpdateDateColumn({
    name: "updated_at",
  })
  updatedAt: Date;

}