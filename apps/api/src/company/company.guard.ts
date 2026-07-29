//====================================================
// D:\aruna\apps\api\src\company\company.guard.ts
//====================================================

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from "@nestjs/common";
import { DataSource } from "typeorm";
import * as bcrypt from "bcrypt";
import * as argon2 from "argon2";

@Injectable()
export class CompanyGuard implements CanActivate {
  constructor(private readonly dataSource: DataSource) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException("User tidak terautentikasi");
    }

    // ================= COMPANY =================
    let companyId =
      user.company_id ??
      user.company_uuid ??
      null;

    if (!companyId) {
      // fallback: ambil company pertama milik user
      const row = await this.dataSource.query(
        `
        SELECT c.id
        FROM companies.company c
        JOIN core.users u ON u.company_id = c.id
        WHERE u.id = $1
        LIMIT 1
        `,
        [user.id],
      );

      if (!row?.length) {
        throw new UnauthorizedException("Company tidak ditemukan");
      }

      companyId = row[0].id;
    }

    // ================= ATTACH =================
    request.companyId = companyId;
    request.user = {
      ...user,
      company_id: companyId,
    };

    // ====================================================
    // 🔐 VALIDASI PASSWORD OWNER (PUT & DELETE)
    // ====================================================
    const method = request.method;

    if (method === "PUT" || method === "DELETE") {
      const auth = request.headers?.authorization;

      if (!auth || !auth.startsWith("Tenant ")) {
        throw new ForbiddenException("Password tenant wajib");
      }

      const passwordInput = auth.replace("Tenant ", "").trim();

      const owner = await this.dataSource.query(
        `
        SELECT u.password_hash AS password
        FROM core.users u
        JOIN core.user_roles ur ON ur.user_id = u.id
        JOIN core.roles r ON r.id = ur.role_id
        WHERE u.company_id = $1
          AND r.name = 'OWNER'
        LIMIT 1
        `,
        [companyId],
      );

      if (!owner?.length || !owner[0]?.password) {
        throw new ForbiddenException("Password tenant tidak valid");
      }

      const hash: string = owner[0].password;
      let isValid = false;

      try {
        if (hash.startsWith("$argon2")) {
          isValid = await argon2.verify(hash, passwordInput);
        } else if (hash.startsWith("$2")) {
          isValid = await bcrypt.compare(passwordInput, hash);
        } else {
          throw new Error("Unknown hash format");
        }
      } catch {
        throw new ForbiddenException("Password tenant salah");
      }

      if (!isValid) {
        throw new ForbiddenException("Password tenant salah");
      }
    }

    return true;
  }
}