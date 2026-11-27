//=================================================
// apps/api/src/system/guards/auth-context.guard.ts
//=================================================

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  Inject,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";

import {
  AuthGuard,
} from "@nestjs/passport";

import {
  Pool,
} from "pg";


@Injectable()
export class AuthContextGuard
  implements CanActivate {

  constructor(
    @Inject("PG_POOL")
    private readonly db: Pool,
    private readonly reflector: Reflector,
  ) {}


  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {

    const request =
      context
        .switchToHttp()
        .getRequest();


    /* =====================================================
       RESET CONTEXT
    ===================================================== */

    request.user =
      undefined;

    request.companyId =
      undefined;

    request.tenantId =
      undefined;

    const preferUserAuth = this.reflector.getAllAndOverride<boolean>(
      "prefer-user-auth",
      [context.getHandler(), context.getClass()],
    ) === true;


    /* =====================================================
       1. JWT ADMIN
       
       Admin/system selalu diprioritaskan.
    ===================================================== */

    if (!preferUserAuth) {
      try {
        const adminGuard =
          new (
            AuthGuard("jwt-admin")
          )();

        const authenticated =
          await adminGuard.canActivate(
            context,
          );

        if (
          authenticated &&
          request.user
        ) {
          request.user = {
            ...request.user,
            auth_type: "admin",
          };
        }
      } catch {
        /* lanjut ke JWT user */
      }
    }


    /* =====================================================
       2. JWT USER
    ===================================================== */

    if (
      !request.user
    ) {

      try {

        const userGuard =
          new (
            AuthGuard("jwt-user")
          )();

        const authenticated =
          await userGuard.canActivate(
            context,
          );

        if (
          authenticated &&
          request.user
        ) {

          request.user = {
            ...request.user,

            auth_type:
              "user",
          };
        }

      } catch {
        /* authentication gagal */
      }
    }


    /* =====================================================
       3. WAJIB AUTHENTICATED
    ===================================================== */

    if (
      !request.user
    ) {

      throw new UnauthorizedException(
        "Authentication diperlukan.",
      );
    }


    const user =
      request.user;


    /* =====================================================
       4. SYSTEM CONTEXT
       
       Admin JWT:
         auth_type = admin

       Atau:
         scope = system

       System Company ditentukan backend.
    ===================================================== */

    const isSystem =
      user.auth_type ===
        "admin" ||
      String(
        user.scope ?? "",
      )
        .trim()
        .toLowerCase() ===
        "system";


    if (
      isSystem
    ) {

      const result =
        await this.db.query(
          `
          SELECT
            id
          FROM
            system.system_company
          WHERE
            is_active = TRUE
          ORDER BY
            created_at ASC
          LIMIT 1
          `,
        );

      const systemCompanyId =
        result?.rows?.[0]?.id ??
        null;


      if (
        !systemCompanyId
      ) {

        throw new UnauthorizedException(
          "System Company aktif tidak ditemukan.",
        );
      }


      request.companyId =
        String(
          systemCompanyId,
        );

      request.tenantId =
        undefined;


      request.user = {
        ...user,

        company_id:
          String(
            systemCompanyId,
          ),

        tenant_id:
          null,

        tenantId:
          null,

        scope:
          "system",

        auth_type:
          "admin",

        type:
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
       5. TENANT CONTEXT
       
       User Tenant:
         tenant_id tersedia
         company_id boleh NULL

       Tenant menjadi scope utama apabila user
       tidak memiliki company_id.
    ===================================================== */

    const tenantId =
      user.tenant_id ??
      user.tenantId ??
      null;


    const companyId =
      user.company_id ??
      user.company_uuid ??
      null;


    if (
      tenantId &&
      !companyId
    ) {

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

        auth_type:
          "user",

        type:
          "user",

        manpower_id:
          null,

        penempatan_type:
          null,

        unit_uuid:
          null,

        is_company_placement:
          false,

        is_unit_placement:
          false,

        is_system:
          false,
      };


      return true;
    }


    /* =====================================================
       6. COMPANY CONTEXT
    ===================================================== */

    if (
      !companyId
    ) {

      throw new UnauthorizedException(
        "Company tidak ditemukan.",
      );
    }


    /*
     * Ambil placement dari Team Access.
     *
     * Sumber kebenaran:
     * companies.company_manpower
     */

    const manpowerResult =
      await this.db.query(
        `
        SELECT
          mp.id AS manpower_id,
          mp.penempatan_type,
          mp.unit_usaha_id
        FROM
          companies.company_manpower mp
        WHERE
          mp.user_id = $1
          AND mp.company_id = $2
        LIMIT 1
        `,
        [
          user.id,
          companyId,
        ],
      );


    const manpower =
      manpowerResult.rows?.[0] ??
      null;


    const placementType =
      manpower?.penempatan_type
        ? String(
            manpower.penempatan_type,
          )
            .trim()
            .toLowerCase()
        : null;


    const unitUuid =
      manpower?.unit_usaha_id
        ? String(
            manpower.unit_usaha_id,
          )
        : null;


    /* =====================================================
       VALIDATE PLACEMENT
    ===================================================== */

    if (
      placementType !== null &&
      placementType !== "company" &&
      placementType !== "unit"
    ) {

      throw new UnauthorizedException(
        "Placement user tidak valid.",
      );
    }


    if (
      placementType === "unit" &&
      !unitUuid
    ) {

      throw new UnauthorizedException(
        "Unit placement tidak memiliki Unit Usaha.",
      );
    }


    /* =====================================================
       ATTACH COMPANY CONTEXT
    ===================================================== */

    request.companyId =
      String(
        companyId,
      );

    request.tenantId =
      tenantId
        ? String(
            tenantId,
          )
        : undefined;


    request.user = {
      ...user,

      company_id:
        String(
          companyId,
        ),

      tenant_id:
        tenantId
          ? String(
              tenantId,
            )
          : null,

      tenantId:
        tenantId
          ? String(
              tenantId,
            )
          : null,

      manpower_id:
        manpower?.manpower_id
          ? String(
              manpower.manpower_id,
            )
          : null,

      penempatan_type:
        placementType,

      unit_uuid:
        unitUuid,

      is_company_placement:
        placementType ===
        "company",

      is_unit_placement:
        placementType ===
        "unit",

      scope:
        user.scope &&
        String(
          user.scope,
        )
          .trim()
          .toLowerCase() !==
          "tenant"
          ? user.scope
          : "company",

      auth_type:
        "user",

      type:
        "user",

      is_system:
        false,
    };


    return true;
  }
}
