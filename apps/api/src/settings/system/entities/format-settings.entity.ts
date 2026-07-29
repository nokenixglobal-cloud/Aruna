//=========================================================================
// D:\aruna\apps\api\src\settings\system\entities\format-settings.entity.ts
//=========================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({
  schema: "settings",
  name: "system_format_settings",
})
export class FormatSettings {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "thousand_separator" })
  thousand_separator: string;

  @Column({ name: "decimal_separator" })
  decimal_separator: string;

  @Column({ name: "decimal_digits", type: "int" })
  decimal_digits: number;

  @Column({ name: "currency_symbol" })
  currency_symbol: string;

  @Column({ name: "currency_position" })
  currency_position: string;

  @Column({ name: "currency_space", default: true })
  currency_space: boolean;

  @Column({ name: "percent_decimal", type: "int" })
  percent_decimal: number;

  @CreateDateColumn({ name: "created_at" })
  created_at: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updated_at: Date;
}
