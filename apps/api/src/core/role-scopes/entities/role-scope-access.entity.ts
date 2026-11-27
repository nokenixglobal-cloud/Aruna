//============================================================
// apps\api\src\core\role-scope-access\entities\role-scope-access.entity.ts
//============================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Unique,
  Index,
} from "typeorm";

import {
  RoleEntity,
} from "../../roles/entities/role.entity";

import {
  RoleScopeEntity,
} from "../../role-scopes/entities/role-scope.entity";


@Entity({
  name: "role_scope_access",
  schema: "core",
})

@Unique(
  "role_scope_access_role_scope_unique",
  [
    "role_id",
    "allowed_scope_id",
  ],
)

@Index(
  "idx_role_scope_access_role",
  [
    "role_id",
  ],
)

@Index(
  "idx_role_scope_access_scope",
  [
    "allowed_scope_id",
  ],
)

export class RoleScopeAccessEntity {

  // ==========================================================
  // ID
  // ==========================================================

  @PrimaryGeneratedColumn("uuid")
  id: string;


  // ==========================================================
  // ROLE
  //
  // Role yang diberikan kewenangan untuk menggunakan
  // / mengelola scope tertentu.
  //
  // Contoh:
  //
  // OWNER → COMPANY
  //
  // OWNER tetap memiliki scope TENANT pada
  // core.roles.scope_id.
  // ==========================================================

  @Column({
    type: "uuid",
  })
  role_id: string;

  @ManyToOne(
    () => RoleEntity,
    {
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
  )
  @JoinColumn({
    name: "role_id",
  })
  role: RoleEntity;


  // ==========================================================
  // ALLOWED SCOPE
  //
  // Scope yang boleh digunakan oleh role.
  //
  // Contoh:
  //
  // OWNER
  //   role.scope       = TENANT
  //   allowed_scope    = COMPANY
  // ==========================================================

  @Column({
    type: "uuid",
  })
  allowed_scope_id: string;

  @ManyToOne(
    () => RoleScopeEntity,
    {
      onDelete: "RESTRICT",
      onUpdate: "CASCADE",
    },
  )
  @JoinColumn({
    name: "allowed_scope_id",
  })
  allowed_scope: RoleScopeEntity;


  // ==========================================================
  // CREATED AT
  // ==========================================================

  @Column({
    type: "timestamp",
    nullable: false,
    default: () => "CURRENT_TIMESTAMP",
  })
  created_at: Date;


  // ==========================================================
  // UPDATED AT
  // ==========================================================

  @Column({
    type: "timestamp",
    nullable: false,
    default: () => "CURRENT_TIMESTAMP",
  })
  updated_at: Date;
}