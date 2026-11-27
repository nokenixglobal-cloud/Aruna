//==============================================================================
// apps\api\src\system\system-security\role-permissions\entity\role-permission.entity.ts
//==============================================================================

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from "typeorm";

import { PermissionEntity } from "../../permissions/entities/permission.entity";
// pastikan path RoleEntity sesuai lokasi entity roles kamu
import { RoleEntity } from "../../../core/roles/entities/role.entity";

@Entity({ name: "role_permissions", schema: "core" })
@Unique("role_permission_unique", ["role_id", "permission_id"])
export class RolePermissionEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("uuid", { nullable: true })
  role_id: string;

  @Column({ nullable: true })
  permission_id: number;

  @ManyToOne(() => RoleEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "role_id" })
  role: RoleEntity;

  @ManyToOne(() => PermissionEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "permission_id" })
  permission: PermissionEntity;
}