//===============================================================
// D:\aruna\apps\api\src\app-users\bootstrap\bootstrap.service.ts
//===============================================================

import { Injectable } from "@nestjs/common";
import { Pool } from "pg";

@Injectable()
export class AppUserService {
  private pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  // =====================================================
  // FINAL /me — SUMBER DATA UTAMA UI
  // Dipakai oleh:
  // - Sidebar
  // - Header
  // - Context Dashboard User
  // =====================================================
  async getMe(userId: string, authUser?: any) {

    // =====================================================
    // [1] USER — MASTER USER (core.users)
    // =====================================================
    const userRes = await this.pool.query(
      `
      SELECT 
        id,
        email,
        status_setup,
        has_paid,
        is_approved
      FROM core.users
      WHERE id = $1::uuid
      LIMIT 1
      `,
      [userId]
    );

    const user = userRes.rows[0] || null;

    // =====================================================
    // [2] COMPANY — RELASI USER → COMPANY
    // Tabel masih di public (SUDAH BENAR)
    // =====================================================
    const companyRes = await this.pool.query(
      `
      SELECT
        id,
        company_name,
        company_type,
        company_logo,
        company_address,
        company_email,
        no_hp,
        npwp,
        nib
      FROM public.companies
      WHERE user_id = $1::uuid
      LIMIT 1
      `,
      [userId]
    );

    const company = companyRes.rows[0] || null;

    // =====================================================
    // [3] UNIT USAHA + BIDANG USAHA (SCHEMA-AWARE)
    // - unit.unit_usaha
    // - unit.unit_bidang_usaha
    // - public.bidang_usaha
    //
    // OUTPUT DISENGAJA FLAT + STABIL
    // agar Sidebar tidak pecah
    // =====================================================
    const unitsRes = await this.pool.query(
      `
      SELECT
        uu.id               AS unit_id,
        uu.nama_unit,
        uu.alamat_unit,
        uu.logo_unit,

        bu.id               AS bidang_id,
        bu.nama             AS bidang_nama,
        bu.kode             AS bidang_kode
      FROM unit.unit_usaha uu
      LEFT JOIN unit.unit_bidang_usaha ubu 
        ON ubu.unit_id = uu.id
      LEFT JOIN public.bidang_usaha bu 
        ON bu.id = ubu.bidang_usaha_id
      WHERE uu.user_id = $1::uuid
      ORDER BY uu.id
      `,
      [userId]
    );

    // =====================================================
    // [4] NORMALISASI UNIT → 1 UNIT = 1 BIDANG (SIAP SIDEBAR)
    // Sidebar hanya butuh:
    // - unit.id
    // - unit.nama_unit
    // - unit.bidang_usaha (OBJECT, bukan array)
    // =====================================================
    const unitMap = new Map<number, any>();

    for (const r of unitsRes.rows) {
      if (!unitMap.has(r.unit_id)) {
        unitMap.set(r.unit_id, {
          id: r.unit_id,
          nama_unit: r.nama_unit,
          alamat_unit: r.alamat_unit,
          logo_unit: r.logo_unit,
          bidang_usaha: r.bidang_id
            ? {
                id: r.bidang_id,
                nama: r.bidang_nama,
                kode: r.bidang_kode,
              }
            : null,
        });
      }
    }

    const units = Array.from(unitMap.values());

    // =====================================================
    // [5] FINAL RESPONSE (STABIL & KONSISTEN)
    // =====================================================
    return {
      user: {
        ...user,
        role: authUser?.role,     // ⬅ dari JWT strategy
        roles: authUser?.roles,   // ⬅ INI YANG SIDEBAR BUTUH
      },
      company,
      units,
    };

  }
}
