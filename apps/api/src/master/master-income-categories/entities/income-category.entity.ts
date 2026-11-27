//===============================================================================
// apps\api\src\master\master-income-categories\entities\income-category.entity.ts
//===============================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from "typeorm";

import { IncomeType } from "../../master-income-types/entities/income-type.entity";


@Entity({
  schema: "master",
  name: "income_categories",
})

@Index(["name"], { unique: true })

@Index(["isActive"])

export class IncomeCategory {

  /* =====================================================
     PRIMARY KEY
  ===================================================== */

  @PrimaryGeneratedColumn("uuid")
  id: string;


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
  )
  types: IncomeType[];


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