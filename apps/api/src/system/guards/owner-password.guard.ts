//============================================
// apps\api\src\guards\owner-password.guard.ts
//============================================

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  UnauthorizedException,
} from "@nestjs/common";

import { DataSource } from "typeorm";

import * as bcrypt from "bcrypt";
import * as argon2 from "argon2";

@Injectable()
export class OwnerPasswordGuard
  implements CanActivate
{
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {

    const request =
      context
        .switchToHttp()
        .getRequest();

    const user =
      request.user;

    // ============================================================
    // 1. USER WAJIB LOGIN
    // ============================================================

    if (!user) {
      throw new UnauthorizedException(
        "User tidak terautentikasi.",
      );
    }

    // ============================================================
    // 2. COMPANY CONTEXT WAJIB ADA
    //
    // OWNER adalah ROLE COMPANY.
    // Bukan SYSTEM.
    // ============================================================

    const companyId =
      user.company_id ??
      request.companyId ??
      null;

    if (!companyId) {
      throw new ForbiddenException(
        "Company tidak ditemukan.",
      );
    }

    // ============================================================
    // 3. PASSWORD OWNER
    // ============================================================

    const passwordInput =
      request.headers[
        "x-owner-password"
      ] ??
      request.body?.owner_password;

    if (
      !passwordInput ||
      !String(
        passwordInput,
      ).trim()
    ) {
      throw new ForbiddenException(
        "Password owner wajib.",
      );
    }

    // ============================================================
    // 4. CARI OWNER DARI COMPANY ROLE
    //
    // OWNER:
    //   core.company_roles
    //
    // BUKAN:
    //   core.roles
    //
    // Company ditentukan dari:
    //   company_roles.company_id
    //
    // User ditentukan dari:
    //   user_roles.company_role_id
    // ============================================================

    const owner =
      await this.dataSource.query(
        `
        SELECT
          u.password_hash AS password

        FROM core.users u

        INNER JOIN core.user_roles ur
          ON ur.user_id = u.id

        INNER JOIN core.company_roles cr
          ON cr.id =
             ur.company_role_id

        INNER JOIN core.role_scopes rs
          ON rs.id =
             cr.scope_id

        WHERE
          u.company_id = $1

          AND cr.company_id = $1

          AND LOWER(
            TRIM(cr.name)
          ) = 'owner'

          AND LOWER(
            TRIM(rs.code)
          ) = 'company'

          AND cr.is_active = true

          AND rs.is_active = true

        LIMIT 1
        `,
        [
          companyId,
        ],
      );

    // ============================================================
    // 5. OWNER TIDAK DITEMUKAN
    // ============================================================

    if (
      !owner?.length ||
      !owner[0]?.password
    ) {
      throw new ForbiddenException(
        "User OWNER tidak ditemukan.",
      );
    }

    // ============================================================
    // 6. VALIDASI PASSWORD
    //
    // Support:
    //   Argon2
    //   bcrypt
    //
    // User baru menggunakan Argon2.
    // ============================================================

    const hash: string =
      String(
        owner[0].password,
      );

    const password =
      String(
        passwordInput,
      ).trim();

    let isValid =
      false;

    try {

      if (
        hash.startsWith(
          "$argon2",
        )
      ) {

        isValid =
          await argon2.verify(
            hash,
            password,
          );

      } else if (
        hash.startsWith("$2")
      ) {

        isValid =
          await bcrypt.compare(
            password,
            hash,
          );
      }

    } catch {
      isValid = false;
    }

    // ============================================================
    // 7. PASSWORD SALAH
    // ============================================================

    if (!isValid) {
      throw new ForbiddenException(
        "Password owner salah.",
      );
    }

    // ============================================================
    // 8. BERHASIL
    // ============================================================

    return true;
  }
}