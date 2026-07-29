//===========================================================================
// D:\aruna\apps\api\src\settings\system\entities\accounting-period.entity.ts
//===========================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from "typeorm";

@Entity({
  schema: "settings",
  name: "accounting_periods",
})
@Index(["company_id", "year", "month"], { unique: true })
export class AccountingPeriod {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  company_id: string;

  @Column({ type: "int" })
  year: number;

  @Column({ type: "int" })
  month: number;

  @Column({
    type: "varchar",
    length: 10,
  })
  status: "open" | "prepared" | "closed";

  @Column({ type: "text", nullable: true })
  note?: string | null;

  @Column({ type: "timestamp", nullable: true })
  closed_at?: Date | null;

  @CreateDateColumn({ type: "timestamp" })
  created_at: Date;
}
