//===================================================================
// D:\aruna\apps\api\src\settings\security\services\access.service.ts
//===================================================================

import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

import {
  CreatePermissionDto,
  AssignPermissionDto,
  UnassignPermissionDto,
  GetRolePermissionsDto
} from '../dto/access.dto';

@Injectable()
export class AccessService {
  
  // 🔥 Pool PostgreSQL (pengganti InjectPool)
  private readonly pool = new Pool();

  // ======================================================
  // 1. Create a new permission
  // ======================================================
  async createPermission(dto: CreatePermissionDto) {
    const res = await this.pool.query(
      `
      INSERT INTO core.permissions (feature_key, action)
      VALUES ($1,$2)
      RETURNING *
      `,
      [dto.feature_key, dto.action],
    );
    return res.rows[0];
  }

  // ======================================================
  // 2. Get all permissions
  // ======================================================
  async getAllPermissions() {
    const res = await this.pool.query(
      `
      SELECT * 
      FROM core.permissions
      ORDER BY feature_key, action
      `
    );
    return res.rows;
  }

  // ======================================================
  // 3. Assign permission to role
  // ======================================================
  async assignPermission(dto: AssignPermissionDto) {
    const res = await this.pool.query(
      `
      INSERT INTO core.role_permissions (role_id, permission_id)
      VALUES ($1,$2)
      ON CONFLICT DO NOTHING
      RETURNING *
      `,
      [dto.role_id, dto.permission_id],
    );
    return res.rows[0] || { assigned: false };
  }

  // ======================================================
  // 4. Unassign permission from role
  // ======================================================
  async unassignPermission(dto: UnassignPermissionDto) {
    await this.pool.query(
      `
      DELETE FROM core.role_permissions
      WHERE role_id = $1 AND permission_id = $2
      `,
      [dto.role_id, dto.permission_id],
    );
    return { removed: true };
  }

  // ======================================================
  // 5. List permissions for a role
  // ======================================================
  async getRolePermissions(dto: GetRolePermissionsDto) {
    const res = await this.pool.query(
      `
      SELECT p.* 
      FROM core.role_permissions rp
      JOIN core.permissions p ON p.id = rp.permission_id
      WHERE rp.role_id = $1
      ORDER BY p.feature_key, p.action
      `,
      [dto.role_id],
    );
    return res.rows;
  }

  // ======================================================
  // 6. Permission Matrix — All roles with permissions
  // ======================================================
  async getPermissionMatrix() {
    const res = await this.pool.query(
      `
      SELECT 
        r.id AS role_id,
        r.name AS role_name,
        p.id AS permission_id,
        p.feature_key,
        p.action
      FROM core.roles r
      LEFT JOIN core.role_permissions rp ON rp.role_id = r.id
      LEFT JOIN core.permissions p ON p.id = rp.permission_id
      ORDER BY r.id, p.feature_key, p.action
      `
    );

    return res.rows;
  }
}
