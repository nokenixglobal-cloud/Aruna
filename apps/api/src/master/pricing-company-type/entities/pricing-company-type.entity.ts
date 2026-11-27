import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({ schema: "master", name: "pricing_company_types" })
export class PricingCompanyTypeEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid" })
  company_type_id!: string;

  @Column({ type: "varchar", length: 20 })
  billing_cycle!: "MONTHLY" | "YEARLY";

  @Column({ type: "integer", default: 0 })
  price!: number;

  @Column({ type: "integer", default: 0 })
  discount_rp!: number;

  @Column({ type: "numeric", precision: 5, scale: 2, default: 0 })
  discount_pct!: number;

  @Column({ type: "integer", default: 0 })
  final_price!: number;

  @Column({ type: "boolean", default: true })
  is_active!: boolean;

  @CreateDateColumn({ type: "timestamptz", name: "created_at" })
  created_at!: Date;

  @UpdateDateColumn({ type: "timestamptz", name: "updated_at" })
  updated_at!: Date;
}
