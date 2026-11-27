//===================================================================
// apps\api\src\settings\security\services\access.service.ts
//===================================================================

import {
  Injectable,
  Inject,
  BadRequestException,
} from "@nestjs/common";

import { Pool } from "pg";
import { isStandardPermissionAction } from "../../../core/permissions/permission-actions";

import {
  CreatePermissionDto,
  AssignPermissionDto,
  UnassignPermissionDto,
  GetRolePermissionsDto,
} from "../dto/access.dto";

@Injectable()
export class AccessService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}

  // ======================================================
  // 1. Create a new permission
  // ======================================================
  async createPermission(dto: CreatePermissionDto) {
    const action = String(dto.action ?? "").trim().toLowerCase();
    if (!isStandardPermissionAction(action)) {
      throw new BadRequestException(
        "Tindakan hak akses harus salah satu dari: Lihat, Tambah, Ubah, Hapus, Setujui, atau Ekspor.",
      );
    }

    const res = await this.pool.query(
      `
      INSERT INTO core.permissions (feature_key, action)
      VALUES ($1,$2)
      RETURNING *
      `,
      [dto.feature_key, action],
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
    const permission = await this.pool.query(
      `SELECT action FROM core.permissions WHERE id = $1 LIMIT 1`,
      [dto.permission_id],
    );
    if (!permission.rows[0]) {
      throw new BadRequestException("Hak akses tidak ditemukan.");
    }
    if (permission.rows[0].action === "manage") {
      throw new BadRequestException(
        "Izin Kelola penuh adalah izin lama dan tidak dapat diberikan lagi. Pilih tindakan standar yang tersedia.",
      );
    }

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
