//=================================================
// D:\aruna\apps\api\src\system\users\user.guard.ts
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
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const user = req.user;

    // =================================================
    // 1. TOKEN WAJIB ADA
    // =================================================
    if (!user) {
      throw new UnauthorizedException("Token user tidak valid.");
    }

    // =================================================
    // 2. HANYA USER (bukan admin panel auth)
    // =================================================
    if (user.type && !["user", "admin", "system"].includes(user.type)) {
      throw new ForbiddenException("Tipe akun tidak diizinkan.");
    }


    // =================================================
    // 3. NORMALISASI ROLE
    // =================================================
    const roles = (user.roles || []).map((r: any) => {
      if (typeof r === "string") {
        return {
          name: r.toLowerCase(),
          level: user.role === "seller" ? "staff" :
                user.role === "owner" ? "owner" :
                "viewer",
          scope: user.scope || "public",
        };
      }

      return {
        name: String(r?.name || "").toLowerCase(),
        level: String(r?.level || "").toLowerCase(),
        scope: String(r?.scope || "").toLowerCase(),
      };
    });

    if (roles.length === 0) {
      roles.push({ name: "buyer", level: "viewer", scope: "public" });
    }

    const hasLevel = (levels: string[]) =>
      roles.some((r) => levels.includes(r.level));

    const hasScope = (scopes: string[]) =>
      roles.some((r) => scopes.includes(r.scope));

    const hasRole = (name: string) =>
      roles.some((r) => r.name === name);

    const url: string = req.originalUrl || "";

    // =================================================
    // 4. ROUTE UMUM USER LOGIN
    // =================================================
    const openRoutes = [
      "/marketplace",
      "/products",
      "/catalog",
      "/profile",
      "/me",
      "/billing",
      "/payment",
      "/va",
      "/setup-awal",
      "/system/setup-awal",
    ];

    if (openRoutes.some((r) => url.includes(r))) {
      return true;
    }

    // =================================================
    // 5. APPROVAL KHUSUS OWNER
    // =================================================
    if (hasRole("owner") && !user.is_approved) {
      throw new ForbiddenException("Tenant belum disetujui admin.");
    }

    // =================================================
    // TENANT SELF SERVICE (CONFIG PRODUK, DLL)
    // =================================================
    if (url.includes("product-configuration") && hasScope(["tenant"])) {
      return true;
    }

    // =================================================
    // 6. DASHBOARD TENANT
    // SELLER BOLEH, OWNER BOLEH, ADMIN BOLEH
    // =================================================
    if (
      url.includes("/dashboard") ||
      url.includes("/company") ||
      url.includes("/unit-usaha") ||
      url.includes("/tenant")   
    ) {
      
      if (hasScope(["tenant", "system", "seller"]) && hasLevel(["staff", "owner", "admin", "super_admin"])) {
        return true;
      }
      throw new ForbiddenException("Akses dashboard ditolak.");
    }

    // =================================================
    // 7. AREA SYSTEM (ADMIN GLOBAL)
    // =================================================
    if (url.includes("/system")) {
      if (hasLevel(["super_admin"]) && hasScope(["system"])) {
        return true;
      }
      throw new ForbiddenException("Akses sistem ditolak.");
    }

    // =================================================
    // 8. DEFAULT SAFE
    // =================================================
    if (hasLevel(["viewer", "staff", "owner", "admin", "super_admin"])) {
      return true;
    }

    throw new ForbiddenException("Role user tidak diizinkan.");
  }
}
