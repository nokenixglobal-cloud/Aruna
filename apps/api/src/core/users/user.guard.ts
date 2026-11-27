//=================================================
// apps/api/src/system/users/user.guard.ts
//=================================================

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from "@nestjs/common";

@Injectable()
export class UserGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const req =
      context
        .switchToHttp()
        .getRequest();

    const user =
      req.user;

    // =================================================
    // 1. TOKEN WAJIB ADA
    // =================================================

    if (!user) {
      throw new UnauthorizedException(
        "Token user tidak valid.",
      );
    }

    // =================================================
    // 2. USER TYPE
    //
    // Tidak menentukan role di sini.
    //
    // Authorization dilakukan oleh:
    //
    // PermissionGuard
    //
    // berdasarkan:
    // - user_roles
    // - roles
    // - company_roles
    // - permissions
    // - company_id
    // - tenant_id
    // =================================================

    const userType =
      String(
        user.type ?? "",
      )
        .trim()
        .toLowerCase();

    if (
      userType &&
      ![
        "user",
        "admin",
        "system",
      ].includes(userType)
    ) {
      throw new ForbiddenException(
        "Tipe akun tidak diizinkan.",
      );
    }

    // =================================================
    // 3. USER ID WAJIB ADA
    // =================================================

    if (!user.id) {
      throw new UnauthorizedException(
        "Identitas user tidak ditemukan.",
      );
    }

    // =================================================
    // 4. SELESAI
    //
    // Jangan cek:
    //
    // OWNER
    // SELLER
    // BUYER
    // STAFF
    // ADMIN
    // SUPER_ADMIN
    //
    // di sini.
    //
    // Semua authorization endpoint
    // ditentukan oleh PermissionGuard.
    // =================================================

    return true;
  }
}