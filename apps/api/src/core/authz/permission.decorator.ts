//=================================================
// apps/api/src/core/authz/permission.decorator.ts
//=================================================

import {
  SetMetadata,
} from "@nestjs/common";

/**
 * =================================================
 * PERMISSION METADATA KEY
 * =================================================
 */

export const PERMISSION_KEY =
  "permission";

/**
 * =================================================
 * REQUIRE PERMISSION
 *
 * Contoh:
 *
 * @RequirePermission(
 *   "employee_requests",
 *   "read",
 * )
 *
 * @RequirePermission(
 *   "employee_requests",
 *   "create",
 * )
 * =================================================
 */

export const RequirePermission = (
  featureKey: string,
  action: string,
) =>
  SetMetadata(
    PERMISSION_KEY,
    {
      featureKey,
      action,
    },
  );