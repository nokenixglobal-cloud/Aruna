//=====================================================================
// apps\api\src\core\onboarding-step\entities\onboarding-step.entity.ts
//=====================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({
  schema: "core",
  name: "onboarding_steps",
})
export class OnboardingStepEntity {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    type: "uuid",
  })
  menu_id: string;

  @Column({
    type: "varchar",
    length: 20,
    nullable: true,
  })
  company_type_kode: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  bidang_usaha_id: string | null;

  @Column({
    type: "varchar",
    length: 150,
  })
  title: string;

  @Column({
    type: "text",
    nullable: true,
  })
  description: string | null;

  @Column({
    type: "integer",
    default: 0,
  })
  order_number: number;

  @Column({
    type: "boolean",
    default: true,
  })
  is_required: boolean;

  @Column({
    type: "boolean",
    default: true,
  })
  is_active: boolean;

  @CreateDateColumn({
    type: "timestamp",
  })
  created_at: Date;

  @UpdateDateColumn({
    type: "timestamp",
  })
  updated_at: Date;
}