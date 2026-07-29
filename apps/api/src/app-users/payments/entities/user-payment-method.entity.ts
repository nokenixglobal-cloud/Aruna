//================================================================================
// D:\aruna\apps\api\src\app-users\payments\entities\user-payment-method.entity.ts
//================================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({ schema: "finance", name: "user_payment_methods" })
export class UserPaymentMethod {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  user_id: string;

  @Column()
  payment_type: string; // bank | ewallet | qris

  @Column({ nullable: true })
  provider: string;

  @Column({ nullable: true })
  account_name: string;

  @Column({ nullable: true })
  account_number: string;

  @Column({ type: "date", nullable: true })
  expiry_date?: Date | null;

  @Column({ default: false })
  is_primary: boolean;

  @Column({ default: true })
  is_active: boolean;

  @Column({ type: "jsonb", nullable: true })
  metadata: any;

  @CreateDateColumn({ type: "timestamptz" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updated_at: Date;
}
