//============================================================
// D:\aruna\apps\api\src\guards\owner-password.guard.ts
//============================================================

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from "@nestjs/common";
import { DataSource } from "typeorm";
import * as bcrypt from "bcrypt";
import * as argon2 from "argon2";

@Injectable()
export class OwnerPasswordGuard implements CanActivate {
  constructor(private readonly dataSource: DataSource) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    const passwordInput =
      request.headers["x-owner-password"] ||
      request.body?.owner_password;

    if (!passwordInput) {
      throw new ForbiddenException("Password owner wajib");
    }

    const owner = await this.dataSource.query(
      `
      SELECT u.password_hash AS password
      FROM core.users u
      JOIN core.user_roles ur ON ur.user_id = u.id
      JOIN core.roles r ON r.id = ur.role_id
      WHERE u.tenant_id = $1
        AND r.name = 'OWNER'
      LIMIT 1
      `,
      [user.tenant_id],
    );

    if (!owner?.length || !owner[0]?.password) {
      throw new ForbiddenException("User OWNER tidak ditemukan");
    }

    const hash: string = owner[0].password;
    let isValid = false;

    if (hash.startsWith("$argon2")) {
      isValid = await argon2.verify(hash, passwordInput);
    } else if (hash.startsWith("$2")) {
      isValid = await bcrypt.compare(passwordInput, hash);
    }

    if (!isValid) {
      throw new ForbiddenException("Password owner salah");
    }

    return true;
  }
}
