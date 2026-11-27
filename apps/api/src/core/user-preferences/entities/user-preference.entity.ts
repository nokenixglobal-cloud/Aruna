//============================================================
// apps/api/src/core/user-preferences/entities/user-preference.entity.ts
//============================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Unique,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity({
  name: "user_preferences",
  schema: "core",
})
@Unique(
  "ux_user_preferences_user",
  ["user_id"],
)
export class UserPreferenceEntity {
  // ========================================================
  // ID
  // ========================================================

  @PrimaryGeneratedColumn("uuid")
  id: string;

  // ========================================================
  // USER
  // ========================================================

  @Column({
    type: "uuid",
  })
  user_id: string;

  // ========================================================
  // THEME MODE
  // ========================================================

  @Column({
    type: "varchar",
    length: 10,
    default: "light",
  })
  theme_mode: "light" | "dark";

  // ========================================================
  // PRESET THEME COLOR
  // ========================================================

  @Column({
    type: "varchar",
    length: 30,
    default: "emerald",
  })
  theme_color: string;

  // ========================================================
  // CUSTOM THEME
  // ========================================================

  @Column({
    type: "jsonb",
    nullable: true,
  })
  custom_theme: Record<string, any> | null;

  // ========================================================
  // NOTIFICATIONS
  // ========================================================

  @Column({
    type: "boolean",
    default: true,
  })
  notifications_enabled: boolean;

  @Column({
    type: "jsonb",
    default: () => `'{"transaksi":true,"chat":true,"promo":true,"system":true}'::jsonb`,
  })
  notification_categories: {
    transaksi: boolean;
    chat: boolean;
    promo: boolean;
    system: boolean;
  };

  @Column({ type: "boolean", default: false })
  notification_sound_enabled: boolean;

  @Column({ type: "varchar", length: 30, default: "soft_chime" })
  notification_sound_type: "soft_chime" | "double_chime" | "warm_bell" | "gentle_ping";

  // ========================================================
  // TIMESTAMP
  // ========================================================

  @CreateDateColumn({
    type: "timestamp",
    name: "created_at",
  })
  created_at: Date;

  @UpdateDateColumn({
    type: "timestamp",
    name: "updated_at",
  })
  updated_at: Date;
}
