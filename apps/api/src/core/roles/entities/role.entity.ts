//================================================
// apps\api\src\core\roles\entities\role.entity.ts
//================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";

import { RoleScopeEntity } from "../../role-scopes/entities/role-scope.entity";

@Entity({
  name: "roles",
  schema: "core",
})
export class RoleEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    length: 100,
    nullable: false,
  })
  name: string;

  @Column({
    type: "text",
    nullable: true,
  })
  description: string | null;

  @Column({
    type: "uuid",
    nullable: false,
  })
  scope_id: string;

  @ManyToOne(
    () => RoleScopeEntity,
    {
      nullable: false,
      onDelete: "RESTRICT",
    },
  )
  @JoinColumn({
    name: "scope_id",
  })
  scope: RoleScopeEntity;

  @Column({
    default: true,
  })
  is_active: boolean;
}