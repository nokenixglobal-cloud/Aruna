//======================================================
// apps\api\src\app-users\bootstrap\bootstrap.service.ts
//======================================================

import {
  Injectable,
  Inject,
} from "@nestjs/common";

import { Pool } from "pg";

@Injectable()
export class AppUserService {
  constructor(
    @Inject("PG_POOL")
    private readonly pool: Pool,
  ) {}

  // =====================================================
  // FINAL /me — SUMBER DATA UTAMA UI
  // =====================================================

  async getMe(
    userId: string,
    authUser?: any,
  ) {
    // =====================================================
    // [1] USER — MASTER USER
    // =====================================================

    const userRes =
      await this.pool.query(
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
        [userId],
      );

    const user =
      userRes.rows[0] || null;

    // =====================================================
    // [2] COMPANY
    // =====================================================

    const companyRes =
      await this.pool.query(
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
        [userId],
      );

    const company =
      companyRes.rows[0] || null;

    // =====================================================
    // [3] UNIT USAHA + BIDANG USAHA
    // =====================================================

    const unitsRes =
      await this.pool.query(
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
        [userId],
      );

    // =====================================================
    // [4] NORMALISASI UNIT
    // =====================================================

    const unitMap =
      new Map<number, any>();

    for (const r of unitsRes.rows) {
      if (!unitMap.has(r.unit_id)) {
        unitMap.set(
          r.unit_id,
          {
            id: r.unit_id,
            nama_unit:
              r.nama_unit,
            alamat_unit:
              r.alamat_unit,
            logo_unit:
              r.logo_unit,

            bidang_usaha:
              r.bidang_id
                ? {
                    id: r.bidang_id,
                    nama:
                      r.bidang_nama,
                    kode:
                      r.bidang_kode,
                  }
                : null,
          },
        );
      }
    }

    const units =
      Array.from(
        unitMap.values(),
      );

    // =====================================================
    // [5] FINAL RESPONSE
    // =====================================================

    return {
      user: {
        ...user,

        role:
          authUser?.role,

        roles:
          authUser?.roles,
      },

      company,

      units,
    };
  }
}