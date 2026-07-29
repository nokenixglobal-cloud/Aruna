//======================================================================
// D:\aruna\apps\api\src\settings\roles\repositories\roles.repository.ts
//======================================================================

import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import { CreateRoleDto } from "../dto/create-role.dto";
import { UpdateRoleDto } from "../dto/update-role.dto";

@Injectable()
export class RolesRepository {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  private firstRow(res: any) {
    if (Array.isArray(res)) return res[0];
    if (res?.rows && Array.isArray(res.rows)) return res.rows[0];
    return null;
  }

  list(tenantId: string) {
    return this.dataSource.query(
      `
      SELECT
        r.id,
        r.name,
        r.description,
        r.level,
        r.scope,
        r.is_active,
        COUNT(ur.id)::int AS "usedCount"
        FROM core.roles r
        LEFT JOIN core.user_roles ur ON ur.role_id = r.id
      WHERE r.tenant_id = $1
        AND r.scope = 'tenant'
      GROUP BY r.id
      ORDER BY r.created_at ASC
      `,
      [tenantId],
    );
  }

  async create(tenantId: string, dto: CreateRoleDto) {
    const res = await this.dataSource.query(
      `
      INSERT INTO core.roles (name, description, level, scope, tenant_id, is_active)
      VALUES ($1,$2,$3,'tenant',$4, true)
      RETURNING *
      `,
      [dto.name, dto.description ?? null, dto.level, tenantId],
    );

    return this.firstRow(res);
  }

  async update(tenantId: string, id: string, dto: UpdateRoleDto) {
    const res = await this.dataSource.query(
      `
      UPDATE core.roles
      SET
        name = COALESCE($1,name),
        description = COALESCE($2,description),
        level = COALESCE($3,level),
        updated_at = now()
      WHERE id = $4 AND tenant_id = $5
      RETURNING *
      `,
      [
        dto.name ?? null,
        dto.description ?? null,
        dto.level ?? null,
        id,
        tenantId,
      ],
    );

    return this.firstRow(res);
  }

  async toggle(tenantId: string, id: string) {
    const res = await this.dataSource.query(
      `
      UPDATE core.roles
      SET is_active = NOT is_active, updated_at = now()
      WHERE id = $1 AND tenant_id = $2
      RETURNING *
      `,
      [id, tenantId],
    );

    return this.firstRow(res);
  }

  async isUsed(id: string) {
    const res: any = await this.dataSource.query(
      `SELECT 1 FROM core.user_roles WHERE role_id = $1 LIMIT 1`,
      [id],
    );

    if (Array.isArray(res)) return res.length > 0;
    if (res && Array.isArray(res)) return res.length > 0;
    return false;
  }

  async remove(tenantId: string, id: string) {
    await this.dataSource.query(
      `DELETE FROM core.roles WHERE id = $1 AND tenant_id = $2`,
      [id, tenantId],
    );
  }
}
