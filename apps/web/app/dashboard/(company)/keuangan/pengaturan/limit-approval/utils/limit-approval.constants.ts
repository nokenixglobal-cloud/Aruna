//======================================================================================================
// apps\web\app\dashboard\(company)\keuangan\pengaturan\limit-approval\utils\limit-approval.constants.ts
//======================================================================================================

/* =====================================================
   DEFAULT FORM
===================================================== */

export const DEFAULT_LIMIT_APPROVAL_FORM = {
  role_id: "",
  nominal: 0,
  keterangan: "",
} as const;

/* =====================================================
   API
===================================================== */

export const LIMIT_APPROVAL_API =
  "/api/company/accounting/limit-approval";

/* =====================================================
   COMPANY ROLES API
===================================================== */

export const COMPANY_ROLES_API =
  "/api/core/company-roles/company";
