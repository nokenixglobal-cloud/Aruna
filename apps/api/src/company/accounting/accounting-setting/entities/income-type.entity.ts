//==================================================================================
// apps\api\src\company\accounting\accounting-setting\entities\income-type.entity.ts
//==================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  Index,
} from "typeorm";

import { IncomeCategory } from "./income-category.entity";


@Entity({
  schema: "finance",
  name: "income_types",
})

@Index(["companyId"])

@Index(["categoryId"])

@Index(["companyId", "categoryId"])

@Index(["masterTypeId"])

export class IncomeType {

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
     CATEGORY REFERENCE
  ===================================================== */

  @Column({
    name: "category_id",
    type: "uuid",
  })
  categoryId: string;


  /* =====================================================
     MASTER TYPE REFERENCE

     NULL  = type custom company
     UUID  = type berasal dari master SYSTEM
  ===================================================== */

  @Column({
    name: "master_type_id",
    type: "uuid",
    nullable: true,
  })
  masterTypeId: string | null;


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
      onDelete: "RESTRICT",
      nullable: false,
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