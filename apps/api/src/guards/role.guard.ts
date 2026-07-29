//===========================================
// D:\aruna\apps\api\src\guards\role.guard.ts
//===========================================

import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "../common/decorators/roles.decorator";

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles =
      this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
        context.getHandler(),
        context.getClass(),
      ]);

    // 🔓 Tidak ada @Roles → BOLEH
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const req = context.switchToHttp().getRequest();
    const user = req.user;
    if (!user) return false;

    const userRoles = (
      user.roles ??
      [user.role]
    ).map((r: string) => String(r).toLowerCase());

    return requiredRoles
      .map((r) => String(r).toLowerCase())
      .some((role) => userRoles.includes(role));
  }
}
