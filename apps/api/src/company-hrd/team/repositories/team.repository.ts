//=======================================================================
// D:\aruna\apps\api\src\company-hrd\team\repositories\team.repository.ts
//=======================================================================

import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { randomUUID } from 'crypto';

@Injectable()
export class TeamRepository {
  constructor(private readonly ds: DataSource) {}

  /* ================= LIST TEAM ================= */

  async list(companyId: string) {
    return this.ds.query(
      `
      SELECT 
        mp.id AS manpower_id,
        mp.nama,
        mp.email,
        mp.no_hp,

        cj.name AS jabatan_name,

        CASE
          WHEN mp.penempatan_type = 'company' THEN 'Kantor Pusat'
          WHEN mp.penempatan_type = 'unit' THEN cu.unit_name
          ELSE 'Belum ditempatkan'
        END AS penempatan_name,

        u.id AS user_id,
        u.status_aktif,
        u.is_admin,

        STRING_AGG(DISTINCT r.name, ',') AS roles,

        COALESCE(
          JSON_AGG(
            DISTINCT JSONB_BUILD_OBJECT(
              'feature_key', p.feature_key,
              'action', p.action
            )
          ) FILTER (WHERE p.id IS NOT NULL),
          '[]'
        ) AS permissions

      FROM companies.company_manpower mp

      INNER JOIN core.users u ON u.id = mp.user_id
      INNER JOIN core.user_roles ur ON ur.user_id = u.id
      INNER JOIN core.roles r ON r.id = ur.role_id

      LEFT JOIN core.user_permissions up ON up.user_id = u.id
      LEFT JOIN core.permissions p ON p.id = up.permission_id

      LEFT JOIN companies.company_jabatan cj ON cj.id = mp.jabatan_id
      LEFT JOIN companies.company_units cu ON cu.unit_uuid = mp.unit_usaha_id

      WHERE mp.company_id = $1

      AND EXISTS (
        SELECT 1
        FROM core.user_roles ur2
        JOIN core.roles r2 ON r2.id = ur2.role_id
        WHERE ur2.user_id = u.id
        AND r2.name = 'EMPLOYEE'
      )

      GROUP BY 
        mp.id,
        mp.nama,
        mp.email,
        mp.no_hp,
        cj.name,
        cu.unit_name,
        u.id,
        u.status_aktif,
        u.is_admin,
        mp.created_at

      ORDER BY mp.created_at DESC
      `,
      [companyId],
    );
  }

  /* ================= CREATE TEAM ================= */

  async create(companyId: string, dto: any) {
    return this.ds.transaction(async (manager) => {

      // 1️⃣ Ambil manpower
      const manpower = await manager.query(
        `
        SELECT id, nama, email, user_id
        FROM companies.company_manpower
        WHERE id = $1 AND company_id = $2
        `,
        [dto.manpower_id, companyId],
      );

      if (!manpower.length) {
        throw new Error('Manpower tidak ditemukan');
      }

      const mp = manpower[0];
      let userId = mp.user_id;

      // 2️⃣ Jika belum punya user → buat user baru
      if (!userId) {
        const newUser = await manager.query(
          `
          INSERT INTO core.users
            (id, nama, email, company_id, status_aktif, first_login)
          VALUES
            ($1, $2, $3, $4, 1, true)
          RETURNING id
          `,
          [
            randomUUID(),
            mp.nama,
            mp.email,
            companyId,
          ],
        );

        userId = newUser[0].id;

        await manager.query(
          `
          UPDATE companies.company_manpower
          SET user_id = $1
          WHERE id = $2
          `,
          [userId, mp.id],
        );
      }

      // 3️⃣ Update jabatan
      if (dto.jabatan_id) {
        await manager.query(
          `
          UPDATE companies.company_manpower
          SET jabatan_id = $1
          WHERE id = $2
          `,
          [dto.jabatan_id, mp.id],
        );
      }

      // 4️⃣ Ambil role EMPLOYEE
// 4️⃣ Ambil role EMPLOYEE & BUYER
const roles = await manager.query(
  `
  SELECT id, name
  FROM core.roles
  WHERE name IN ('EMPLOYEE', 'BUYER')
  `,
);

if (roles.length < 2) {
  throw new Error('Role EMPLOYEE atau BUYER tidak ditemukan');
}

// 5️⃣ Assign kedua role jika belum ada
for (const role of roles) {

  const exists = await manager.query(
    `
    SELECT 1
    FROM core.user_roles
    WHERE user_id = $1 AND role_id = $2
    `,
    [userId, role.id],
  );

  if (!exists.length) {
    await manager.query(
      `
      INSERT INTO core.user_roles (user_id, role_id)
      VALUES ($1, $2)
      `,
      [userId, role.id],
    );
  }
}

      // 6️⃣ Simpan permissions (FIXED VERSION)
// selalu hapus dulu
await manager.query(
  `
  DELETE FROM core.user_permissions
  WHERE user_id = $1
  `,
  [userId],
);

// lalu insert jika ada
if (dto.permissions?.length) {
  for (const permissionKey of dto.permissions) {

    const perm = await manager.query(
      `
      SELECT id
      FROM core.permissions
      WHERE feature_key = $1
      `,
      [permissionKey],
    );

for (const p of perm) {
  await manager.query(
    `
    INSERT INTO core.user_permissions (user_id, permission_id)
    VALUES ($1, $2)
    `,
    [userId, p.id],
  );
}
  }
}

      return { ok: true };
    });
  }

  /* ================= EXISTS ================= */

  async exists(id: string, companyId: string) {
    const res = await this.ds.query(
      `
      SELECT id
      FROM core.users
      WHERE id = $1 AND company_id = $2
      `,
      [id, companyId],
    );

    return res.length > 0;
  }

  /* ================= REMOVE EMPLOYEE ROLE ================= */

  async remove(id: string, companyId: string) {

    const role = await this.ds.query(
      `
      SELECT id
      FROM core.roles
      WHERE name = 'EMPLOYEE'
      `,
    );

    if (!role.length) {
      throw new Error('Role EMPLOYEE tidak ditemukan');
    }

    const roleId = role[0].id;

    await this.ds.query(
      `
      DELETE FROM core.user_roles
      WHERE user_id = $1 AND role_id = $2
      `,
      [id, roleId],
    );

    return { ok: true };
  }

  /* ================= TOGGLE STATUS ================= */
  async toggle(userId: string) {

    const user = await this.ds.query(
      `
      SELECT status_aktif
      FROM core.users
      WHERE id = $1
      `,
      [userId],
    );

    if (!user.length) {
      throw new Error('User tidak ditemukan');
    }

    const current = user[0].status_aktif;
    const newStatus = current === 1 ? 0 : 1;

    await this.ds.query(
      `
      UPDATE core.users
      SET status_aktif = $1
      WHERE id = $2
      `,
      [newStatus, userId],
    );

    return { ok: true, status: newStatus };
  }  
}