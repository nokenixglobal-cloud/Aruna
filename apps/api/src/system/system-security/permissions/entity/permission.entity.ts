//=================================================================
// apps\api\src\system\system-security\permissions\entity\permission.entity.ts
//=================================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";

@Entity({ name: "permissions", schema: "core" })
@Unique("ux_permissions_feature_action", ["feature_key", "action"])
export class PermissionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  feature_key: string;

  @Column({ length: 50 })
  action: string;

  // 🔥 TAMBAHKAN INI
  @Column({ default: true })
  is_active: boolean;
}