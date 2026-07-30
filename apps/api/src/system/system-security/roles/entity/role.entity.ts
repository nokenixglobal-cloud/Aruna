//==============================================================
// apps\api\src\system\system-security\roles\entity\role.entity.ts
//==============================================================

import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "roles", schema: "core" })
export class RoleEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ length: 100, nullable: true })
  name: string;

  @Column({ type: "text", nullable: true })
  description: string;

	@Column("uuid", { nullable: true })
	tenant_id?: string | null;

  @Column({ length: 20, default: "staff" })
  level: string;

  @Column({ length: 20, default: "tenant" })
  scope: string;

  @Column({ default: true })
  is_active: boolean;
}