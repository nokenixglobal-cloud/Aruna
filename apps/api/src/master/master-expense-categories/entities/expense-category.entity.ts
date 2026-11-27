//=================================================================================
// apps\api\src\master\master-expense-categories\entities\expense-category.entity.ts
//=================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from "typeorm";

import { ExpenseType } from "../../master-expense-types/entities/expense-type.entity";

@Entity({
  schema: "master",
  name: "expense_categories",
})
@Index(["name"], { unique: true })
@Index(["isActive"])
export class ExpenseCategory {
  @PrimaryGeneratedColumn("uuid")
  id: string;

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

  @OneToMany(
    () => ExpenseType,
    (type) => type.category,
  )
  types: ExpenseType[];

  @CreateDateColumn({
    name: "created_at",
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: "updated_at",
  })
  updatedAt: Date;
}

