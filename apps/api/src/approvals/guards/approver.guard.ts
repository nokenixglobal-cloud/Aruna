//================================================
// apps/api/src/approvals/guards/approver.guard.ts
//================================================

import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";

/* =====================================================
   GUARD
===================================================== */

@Injectable()
export class ApproverGuard
  implements CanActivate {

  canActivate(
    context: ExecutionContext,
  ): boolean {

    const req =
      context
        .switchToHttp()
        .getRequest();

    const user =
      req.user;

    /* =================================================
       WAJIB LOGIN
    ================================================= */

    if (!user) {
      throw new ForbiddenException(
        "User tidak ditemukan",
      );
    }

    /* =================================================
       COMPANY CONTEXT
       
       AuthContextGuard sudah menentukan:
       
       SYSTEM
         → System Company aktif
       
       COMPANY
         → user.company_id
       
       ApproverGuard hanya menggunakan context
       yang sudah ditetapkan oleh AuthContextGuard.
    ================================================= */

    const companyId =
      req.companyId ?? null;

    if (!companyId) {
      throw new ForbiddenException(
        "Company ID tidak ditemukan",
      );
    }

    /* =================================================
       GET
       
       LIST + DETAIL cukup membutuhkan:
       - authentication
       - company context
       
       Hak approve/reject tetap diperiksa
       oleh ApprovalService + APPROVAL_POLICY.
    ================================================= */

    if (
      req.method === "GET"
    ) {
      return true;
    }

    // Role dan limit diperiksa per entity oleh ApprovalService.
    // Guard hanya memastikan autentikasi dan company context sehingga
    // approval berbasis company_roles (mis. limit dana) dapat diproses.
    return true;
  }
}
