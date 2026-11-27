//=======================================================================================
// apps\api\src\company\accounting\accounting-setting\entities\expense-category.entity.ts
//=======================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from "typeorm";

import { ExpenseType } from "./expense-type.entity";


@Entity({
  schema: "finance",
  name: "expense_categories",
})

@Index(["companyId"])

@Index(
  ["companyId", "name"],
  { unique: true },
)

@Index(
  ["companyId", "id"],
)

@Index(
  ["masterCategoryId"],
)

export class ExpenseCategory {

  /* =====================================================
     PRIMARY KEY
  ===================================================== */

  @PrimaryGeneratedColumn("uuid")
  id: string;


  /* =====================================================
     COMPANY SCOPE
  ===================================================== */

  @Column({
    name: "company_id",
    type: "uuid",
  })
  companyId: string;


  /* =====================================================
     MASTER REFERENCE
     
     NULL  = kategori custom company
     UUID  = kategori berasal dari master SYSTEM
  ===================================================== */

  @Column({
    name: "master_category_id",
    type: "uuid",
    nullable: true,
  })
  masterCategoryId: string | null;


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

  @OneToMany(
    () => ExpenseType,
    (type) => type.category,
    {
      cascade: false,
    },
  )
  types: ExpenseType[];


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