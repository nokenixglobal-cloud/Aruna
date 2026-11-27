//=========================================================================
// apps\api\src\master\master-expense-types\entities\expense-type.entity.ts
//=========================================================================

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

import { ExpenseCategory } from "../../master-expense-categories/entities/expense-category.entity";

@Entity({
  schema: "master",
  name: "expense_types",
})
@Index(["categoryId", "name"], {
  unique: true,
})
@Index(["categoryId"])
@Index(["isActive"])
export class ExpenseType {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    name: "category_id",
    type: "uuid",
  })
  categoryId: string;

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

  @ManyToOne(
    () => ExpenseCategory,
    (category) => category.types,
    {
      nullable: false,
      onDelete: "CASCADE",
    },
  )
  @JoinColumn({
    name: "category_id",
  })
  category: ExpenseCategory;

  @CreateDateColumn({
    name: "created_at",
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: "updated_at",
  })
  updatedAt: Date;
}

