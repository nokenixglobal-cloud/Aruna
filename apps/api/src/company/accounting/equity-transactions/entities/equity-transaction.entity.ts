//==================================================================================================
// D:\aruna\apps\api\src\company\accounting\equity-transaction\entities\equity-transaction.entity.ts
//==================================================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from "typeorm";

@Entity({ name: "owner_equity_transactions", schema: "finance" })
export class EquityTransaction {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("uuid")
  company_id: string;

  @Column("uuid", { nullable: true })
  owner_id?: string | null;

  @Column("uuid", { nullable: true })
  party_id?: string | null;

  @Column({ type: "varchar", nullable: true })
  party_type?: "OWNER" | "INVESTOR" | "ANGGOTA" | null;

  @Column("uuid")
  account_id: string;

  @Column("uuid", { nullable: true })
  accounting_period_id?: string | null;

  @Column({ type: "varchar", length: 50 })
  source_type:
    | "OPENING_CAPITAL"
    | "CAPITAL_ADDITION"
    | "MEMBER_EQUITY"
    | "OWNER_INVESTMENT"
    | "IURAN_POKOK"
    | "IURAN_WAJIB"
    | "IURAN_SUKARELA"
    | "SHU_DITAHAN"
    | "HIBAH"
    | "MODAL_PENYERTAAN";

  @Column({ type: "varchar", length: 3 })
  direction: "IN" | "OUT";

  @Column("numeric", { precision: 14, scale: 2, default: 0 })
  amount_in: number;

  @Column("numeric", { precision: 14, scale: 2, default: 0 })
  amount_out: number;

  @Column({ type: "date" })
  transaction_date: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  reference_type?: string | null;

  @Column("uuid", { nullable: true })
  reference_id?: string | null;

  @Column({ type: "text", nullable: true })
  description?: string | null;

  @Column({ type: "boolean", default: false })
  is_locked: boolean;

  @CreateDateColumn({ type: "timestamp" })
  created_at: Date;

  @Column("uuid", { nullable: true })
  created_by?: string | null;
}
