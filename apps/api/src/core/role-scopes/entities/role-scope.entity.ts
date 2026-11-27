//============================================================
// apps\api\src\core\role-scopes\entities\role-scope.entity.ts
//============================================================

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity({
  name: "role_scopes",
  schema: "core",
})
export class RoleScopeEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;
  
  @Column({
    length: 50,
    unique: true,
  })
  code: string;

  @Column({
    length: 50,
    unique: true,
  })
  name: string;

  @Column({
    type: "text",
    nullable: true,
  })
  description: string | null;

  @Column({
    default: true,
  })
  is_active: boolean;

  @Column({
    type: "timestamp",
    nullable: false,
    default: () => "CURRENT_TIMESTAMP",
  })
  created_at: Date;

  @Column({
    type: "timestamp",
    nullable: false,
    default: () => "CURRENT_TIMESTAMP",
  })
  updated_at: Date;
}