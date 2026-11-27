//============================================
// apps\api\src\system\guards\company.guard.ts
//============================================

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";


@Injectable()
export class CompanyGuard
  implements CanActivate {

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {

    const request =
      context
        .switchToHttp()
        .getRequest();

    const user =
      request.user;


    /* =====================================================
       USER WAJIB TERAUTHENTIKASI
    ===================================================== */

    if (!user) {

      throw new UnauthorizedException(
        "User tidak terautentikasi",
      );
    }


    /* =====================================================
       SYSTEM
       
       System menggunakan:
         request.companyId
         = System Company ID

       Tidak perlu validasi company_id user.
    ===================================================== */

    const userScope =
      String(
        user.scope ?? "",
      )
        .trim()
        .toLowerCase();

    const isSystem =
      user.auth_type ===
        "admin" ||
      userScope ===
        "system";


    if (
      isSystem
    ) {

      if (
        !request.companyId
      ) {

        throw new UnauthorizedException(
          "System Company tidak ditemukan",
        );
      }

      request.tenantId =
        undefined;

      request.user = {
        ...user,

        scope:
          "system",

        type:
          "admin",

        auth_type:
          "admin",

        is_system:
          true,

        is_company_placement:
          false,

        is_unit_placement:
          false,
      };

      return true;
    }


    /* =====================================================
       TENANT
       
       Tenant boleh tidak memiliki company_id.

       Context utama:
         request.tenantId
    ===================================================== */

    const tenantId =
      request.tenantId ??
      user.tenant_id ??
      user.tenantId ??
      null;


    if (
      userScope === "tenant" ||
      (
        tenantId &&
        !(
          user.company_id ??
          user.company_uuid ??
          null
        )
      )
    ) {

      if (!tenantId) {

        throw new UnauthorizedException(
          "Tenant tidak ditemukan",
        );
      }

      request.tenantId =
        String(
          tenantId,
        );

      request.companyId =
        undefined;

      request.user = {
        ...user,

        tenant_id:
          String(
            tenantId,
          ),

        tenantId:
          String(
            tenantId,
          ),

        company_id:
          null,

        scope:
          "tenant",

        type:
          "user",

        auth_type:
          "user",

        is_system:
          false,

        is_company_placement:
          false,

        is_unit_placement:
          false,

        penempatan_type:
          null,

        unit_uuid:
          null,
      };

      return true;
    }


    /* =====================================================
       COMPANY
    ===================================================== */

    const companyId =
      request.companyId ??
      user.company_id ??
      user.company_uuid ??
      null;


    if (!companyId) {

      throw new UnauthorizedException(
        "Company tidak ditemukan",
      );
    }


    request.companyId =
      String(
        companyId,
      );


    /* =====================================================
       PLACEMENT
    ===================================================== */

    const placementType =
      user.penempatan_type
        ? String(
            user.penempatan_type,
          )
            .trim()
            .toLowerCase()
        : null;


    const unitUuid =
      user.unit_uuid
        ? String(
            user.unit_uuid,
          )
        : null;


    /* =====================================================
       VALIDATE PLACEMENT
    ===================================================== */

    if (
      placementType ===
        "unit" &&
      !unitUuid
    ) {

      throw new UnauthorizedException(
        "Unit placement tidak memiliki Unit Usaha.",
      );
    }


    if (
      placementType !== null &&
      placementType !== "company" &&
      placementType !== "unit"
    ) {

      throw new UnauthorizedException(
        "Placement user tidak valid.",
      );
    }


    /* =====================================================
       ATTACH COMPANY CONTEXT
    ===================================================== */

    request.user = {
      ...user,

      company_id:
        String(
          companyId,
        ),

      penempatan_type:
        placementType,

      unit_uuid:
        placementType ===
        "unit"
          ? unitUuid
          : null,

      is_company_placement:
        placementType ===
        "company",

      is_unit_placement:
        placementType ===
        "unit",

      is_system:
        false,

      type:
        "user",

      auth_type:
        "user",
    };


    return true;
  }
}