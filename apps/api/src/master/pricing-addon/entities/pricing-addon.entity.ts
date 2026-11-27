//======================================================
// apps/api/src/master/pricing-addon/entities/pricing-addon.entity.ts
//======================================================

import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({
  schema: "master",
  name: "pricing_addon_modules",
})
export class PricingAddonEntity {

  @PrimaryGeneratedColumn("uuid")
  id!: string;


  @Column({
    type: "uuid",
    name: "addon_module_id",
  })
  addon_module_id!: string;


  @Column({
    type: "integer",
  })
  price!: number;


  @Column({
    type: "integer",
    default: 0,
  })
  discount_rp!: number;


  @Column({
    type: "numeric",
    precision: 5,
    scale: 2,
    default: 0,
  })
  discount_pct!: number;


  @Column({
    type: "integer",
  })
  final_price!: number;


  @Column({
    type: "varchar",
    length: 20,
    default: "YEARLY",
  })
  billing_cycle!:
    | "MONTHLY"
    | "YEARLY";


  @Column({
    type: "boolean",
    default: true,
  })
  is_active!: boolean;


  @CreateDateColumn({
    type: "timestamptz",
    name: "created_at",
    nullable: true,
  })
  created_at!: Date;


  @UpdateDateColumn({
    type: "timestamptz",
    name: "updated_at",
    nullable: true,
  })
  updated_at!: Date;
}