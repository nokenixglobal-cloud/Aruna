//==========================================================================
// D:\aruna\apps\api\src\system\admin\tenant-seller\tenant-seller.service.ts
//==========================================================================

import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class TenantSellerService {
  constructor(private readonly dataSource: DataSource) {}

  async getTenantSellers(query: any) {
    const {
      search,
      sector_uuid,
      status,
      provinsi_id,
      kabupaten_id,
      kecamatan_id,
      desa_id,
    } = query;

    const params: any[] = [];
    let idx = 1;

    let sql = `
      SELECT
        t.id,
        t.nama,
        u.email,
        bu.nama AS bidang_nama,
        p.name AS provinsi,
        k.name AS kabupaten,
        t.is_active
      FROM core.tenants t
      JOIN core.user_roles ur ON ur.tenant_id = t.id
      JOIN core.users u ON u.id = ur.user_id
      JOIN core.roles r ON r.id = ur.role_id
      LEFT JOIN operations.bidang_usaha bu ON bu.sector_uuid = t.sector_uuid
      LEFT JOIN wilayah.provinsi p ON p.id = t.provinsi_id
      LEFT JOIN wilayah.kabupaten k ON k.id = t.kabupaten_id
      WHERE r.scope = 'tenant'
    `;

    // 🔍 SEARCH
    if (search) {
      sql += `
        AND (
          LOWER(t.nama) LIKE $${idx}
          OR LOWER(u.email) LIKE $${idx}
        )
      `;
      params.push(`%${search.toLowerCase()}%`);
      idx++;
    }

    // 🏷️ SECTOR
    // 🏷️ SECTOR (filter by kode sektor, bukan uuid)
    if (sector_uuid && sector_uuid !== "all") {
      sql += ` AND bu.kode = $${idx}`;
      params.push(sector_uuid);
      idx++;
    }

    // 🔴 STATUS
    if (status === "active") {
      sql += ` AND t.is_active = true`;
    } else if (status === "inactive") {
      sql += ` AND t.is_active = false`;
    }

    // 🌍 WILAYAH
    if (provinsi_id) {
      sql += ` AND t.provinsi_id = $${idx}`;
      params.push(provinsi_id);
      idx++;
    }

    if (kabupaten_id) {
      sql += ` AND t.kabupaten_id = $${idx}`;
      params.push(kabupaten_id);
      idx++;
    }

    if (kecamatan_id) {
      sql += ` AND t.kecamatan_id = $${idx}`;
      params.push(kecamatan_id);
      idx++;
    }

    if (desa_id) {
      sql += ` AND t.desa_id = $${idx}`;
      params.push(desa_id);
      idx++;
    }

    // 🧾 ORDER
    sql += ` ORDER BY t.created_at DESC`;

    return this.dataSource.query(sql, params);
  }
}
