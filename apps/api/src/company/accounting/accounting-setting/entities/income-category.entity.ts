//======================================================================================
// apps\api\src\company\accounting\accounting-setting\entities\income-category.entity.ts
//======================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from "typeorm";

import { IncomeType } from "./income-type.entity";


@Entity({
  schema: "finance",
  name: "income_categories",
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

export class IncomeCategory {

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
    () => IncomeType,
    (type) => type.category,
    {
      cascade: false,
    },
  )
  types: IncomeType[];


  /* =====================================================
     TIMESTAMP
  ===================================================== */

  @CreateDateColumn({
    name: "created_at",
    type: "timestamptz",
    default: () => "CURRENT_TIMESTAMP",
  })
  createdAt: Date;


  @UpdateDateColumn({
    name: "updated_at",
    type: "timestamptz",
    default: () => "CURRENT_TIMESTAMP",
  })
  updatedAt: Date;

}