//===================================================
// D:\aruna\apps\api\src\system\admin\admin.guard.ts
//===================================================

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from "@nestjs/common";

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const user = req.user;

    // 1️⃣ VALIDASI LOGIN
    if (!user) {
      throw new UnauthorizedException("Token admin tidak valid.");
    }

    // 2️⃣ PAKSA ID USER (INI KUNCI UTAMA)
    const userId =
      user.id ||
      user.user_id ||
      user.admin_id ||
      user.sub;

    if (!userId) {
      throw new UnauthorizedException("ID admin tidak ditemukan.");
    }

    // inject balik → DIPAKAI SERVICE
    req.user = {
      ...user,
      id: userId,
    };

    // 3️⃣ VALIDASI STATUS AKTIF
    if (
      user.status_aktif !== undefined &&
      Number(user.status_aktif) !== 1
    ) {
      throw new ForbiddenException("Akun admin tidak aktif.");
    }

    // 4️⃣ VALIDASI ROLE ADMIN SISTEM
    const allowedSystemRoles = ["SUPER_ADMIN", "DEVELOPER"];

    const rolesFromArray: string[] = Array.isArray(user.roles)
      ? user.roles
          .map((r: any) =>
            typeof r === "string"
              ? r.toUpperCase()
              : String(r?.name || "").toUpperCase()
          )
          .filter(Boolean)
      : [];

    const roleFromSingle =
      typeof user.role === "string"
        ? user.role.toUpperCase()
        : null;

    const isAdminFlag =
      user.is_admin === true ||
      user.type === "admin" ||
      user.isAdmin === true;

    const hasAccess =
      rolesFromArray.some((r) => allowedSystemRoles.includes(r)) ||
      (roleFromSingle &&
        allowedSystemRoles.includes(roleFromSingle)) ||
      isAdminFlag;

    if (!hasAccess) {
      throw new ForbiddenException("Akses khusus admin sistem.");
    }

    return true;
  }
}
