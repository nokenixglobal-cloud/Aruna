//==================================
// apps\api\src\guards\role.guard.ts
//==================================

import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from "@nestjs/common";

import {
  Reflector,
} from "@nestjs/core";

import {
  ROLES_KEY,
} from "../../common/decorators/roles.decorator";

@Injectable()
export class RoleGuard
  implements CanActivate
{
  constructor(
    private readonly reflector: Reflector,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean {

    // ============================================================
    // REQUIRED ROLES
    // ============================================================

    const requiredRoles =
      this.reflector.getAllAndOverride<
        string[]
      >(
        ROLES_KEY,
        [
          context.getHandler(),
          context.getClass(),
        ],
      );

    // Tidak ada @Roles()
    if (
      !requiredRoles ||
      requiredRoles.length === 0
    ) {
      return true;
    }

    // ============================================================
    // USER
    // ============================================================

    const req =
      context
        .switchToHttp()
        .getRequest();

    const user =
      req.user;

    if (!user) {
      return false;
    }

    // ============================================================
    // NORMALIZE USER ROLES
    // ============================================================

    const userRoles =
      Array.isArray(
        user.roles,
      )
        ? user.roles
            .map(
              (role: any) => {

                if (
                  typeof role ===
                  "string"
                ) {
                  return role
                    .trim()
                    .toLowerCase();
                }

                return String(
                  role?.name ??
                    "",
                )
                  .trim()
                  .toLowerCase();
              },
            )
            .filter(Boolean)
        : [];

    // ============================================================
    // FALLBACK PRIMARY ROLE
    // ============================================================

    if (
      userRoles.length === 0 &&
      typeof user.role ===
        "string"
    ) {
      userRoles.push(
        user.role
          .trim()
          .toLowerCase(),
      );
    }

    // ============================================================
    // REQUIRED ROLES
    // ============================================================

    const normalizedRequiredRoles =
      requiredRoles
        .map(
          (role) =>
            String(role)
              .trim()
              .toLowerCase(),
        )
        .filter(Boolean);

    // ============================================================
    // ROLE MATCH
    // ============================================================

    return normalizedRequiredRoles.some(
      (requiredRole) =>
        userRoles.includes(
          requiredRole,
        ),
    );
  }
}