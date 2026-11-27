//=================================================
// apps/api/src/core/authz/permission.guard.ts
//=================================================

import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";

import {
  Reflector,
} from "@nestjs/core";

import {
  PERMISSION_KEY,
} from "./permission.decorator";

import {
  PermissionService,
} from "./permission.service";

interface PermissionMetadata {
  featureKey: string;
  action: string;
}

@Injectable()
export class PermissionGuard
  implements CanActivate
{
  constructor(
    private readonly reflector: Reflector,
    private readonly permissionService: PermissionService,
  ) {}

  // =================================================
  // CHECK
  // =================================================

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    const permission =
      this.reflector.getAllAndOverride<PermissionMetadata>(
        PERMISSION_KEY,
        [
          context.getHandler(),
          context.getClass(),
        ],
      );

    // =================================================
    // ENDPOINT TIDAK MEMBUTUHKAN PERMISSION
    // =================================================

    if (!permission) {
      return true;
    }

    const req =
      context
        .switchToHttp()
        .getRequest();

    const user =
      req.user;

    // =================================================
    // USER WAJIB SUDAH DIAUTHENTICATE
    // =================================================

    if (!user) {
      throw new ForbiddenException(
        "User tidak terautentikasi.",
      );
    }

    const userId =
      user.id;

    if (!userId) {
      throw new ForbiddenException(
        "User ID tidak ditemukan.",
      );
    }

    // =================================================
    // CONTEXT
    //
    // Context diambil dari session user.
    //
    // company_id → company role
    // tenant_id  → tenant role
    // =================================================

    const companyId =
      user.company_id ??
      null;

    const tenantId =
      user.tenant_id ??
      user.tenantId ??
      null;

    // =================================================
    // CHECK DATABASE
    // =================================================

    const allowed =
      await this.permissionService.hasPermission({
        userId: String(userId),

        featureKey:
          permission.featureKey,

        action:
          permission.action,

        companyId:
          companyId
            ? String(companyId)
            : null,

        tenantId:
          tenantId
            ? String(tenantId)
            : null,
      });

    // =================================================
    // DENIED
    // =================================================

    if (!allowed) {
      throw new ForbiddenException(
        "Permission tidak diizinkan.",
      );
    }

    // =================================================
    // ALLOWED
    // =================================================

    return true;
  }
}