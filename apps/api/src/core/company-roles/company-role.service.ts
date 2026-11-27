// ======================================================================
// apps/api/src/core/company-roles/company-role.service.ts
// ======================================================================

import {
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";

import {
  Pool,
  QueryResult,
} from "pg";


// ======================================================================
// TYPES
// ======================================================================

export type CompanyRoleResponse = {
  id: string;
  company_id: string;
  name: string;
  description: string | null;
  scope_id: string;
  is_active: boolean;
  role_id: string | null;
};


// ======================================================================
// SERVICE
// ======================================================================

@Injectable()
export class CompanyRoleService {

  private readonly pool: Pool;


  // ====================================================================
  // CONSTRUCTOR
  //
  // Menggunakan DATABASE_URL yang sama dengan konfigurasi PostgreSQL
  // project.
  // ====================================================================

  constructor() {

    this.pool =
      new Pool({
        connectionString:
          process.env.DATABASE_URL,
      });

  }


  // ====================================================================
  // GET COMPANY ROLES
  //
  // Hanya mengambil role milik company tertentu.
  //
  // Source:
  // core.company_roles
  //
  // Hanya role aktif yang dikembalikan.
  // ====================================================================

  async findByCompanyId(
    companyId: string,
  ): Promise<CompanyRoleResponse[]> {

    if (!companyId) {
      return [];
    }


    try {

      const result:
        QueryResult<CompanyRoleResponse> =
        await this.pool.query(
          `
          SELECT
            cr.id,
            cr.company_id,
            cr.name,
            cr.description,
            cr.scope_id,
            cr.is_active,
            cr.role_id
          FROM core.company_roles cr
          WHERE cr.company_id = $1
            AND cr.is_active = true
          ORDER BY
            cr.name ASC
          `,
          [
            companyId,
          ],
        );


      return result.rows.map(
        (
          row,
        ) => ({
          id:
            String(
              row.id,
            ),

          company_id:
            String(
              row.company_id,
            ),

          name:
            String(
              row.name,
            ),

          description:
            row.description ??
            null,

          scope_id:
            String(
              row.scope_id,
            ),

          is_active:
            Boolean(
              row.is_active,
            ),

          role_id:
            row.role_id
              ? String(
                  row.role_id,
                )
              : null,
        }),
      );

    } catch (error) {

      console.error(
        "GET COMPANY ROLES ERROR:",
        error,
      );

      throw new InternalServerErrorException(
        "Role company tidak dapat dimuat.",
      );

    }

  }

}