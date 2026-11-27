//==============================================================================================
// apps\api\src\company\accounting\cash-accounts\entities\cash-account-payment-channel.entity.ts
//==============================================================================================
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";

@Entity({
  schema: "finance",
  name: "cash_account_payment_channels",
})
@Unique(
  "uq_cash_account_payment_channel",
  [
    "cash_account_id",
    "payment_channel",
    "unit_uuid",
    "tenant_id",
  ],
)
export class CashAccountPaymentChannelEntity {

  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    type: "uuid",
  })
  cash_account_id: string;

  @Column({
    type: "varchar",
    length: 30,
  })
  payment_channel: string;

  @Column({
    type: "uuid",
    nullable: true,
  })
  company_id?: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  unit_uuid?: string | null;

  @Column({
    type: "uuid",
    nullable: true,
  })
  tenant_id?: string | null;

  @CreateDateColumn({
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP",
  })
  created_at: Date;
}

