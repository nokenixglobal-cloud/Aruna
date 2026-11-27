//=======================================================
//apps\web\app\dashboard\[contextUuid]\bisnis-aktivitas\customer\page.tsx
//=======================================================

"use client";

import React from "react";
import { CustomersPage } from "@/shared/unit-features/customers";
import { useDashboard } from "@/app/dashboard/_core";

interface CustomersPageRouteProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

export default function CustomersPageRoute({
  params,
}: CustomersPageRouteProps) {
  const { contextUuid } =
    React.use(params);

  const {
    tenant,
    company,
    user,
    activeUnit,
  } = useDashboard();

  /*
   * =====================================================
   * TENANT
   *
   * /dashboard/{tenantUuid}/customer
   * =====================================================
   */

  if (
    tenant?.id === contextUuid
  ) {
    return (
      <CustomersPage
        mode="TENANT"
        tenantId={contextUuid}
      />
    );
  }

  /*
   * =====================================================
   * UNIT
   *
   * /dashboard/{unitUuid}/customer
   *
   * Customer Unit menggunakan:
   * - companyId
   * - unitUuid
   * =====================================================
   */

  if (
    activeUnit?.id === contextUuid
  ) {
    const resolvedCompanyId =
      company?.company_uuid ??
      user?.company_uuid ??
      user?.company_id ??
      null;

    if (!resolvedCompanyId) {
      return null;
    }

    return (
      <CustomersPage
        mode="UNIT"
        companyId={resolvedCompanyId}
        unitUuid={contextUuid}
      />
    );
  }

  /*
   * =====================================================
   * CONTEXT BELUM TERSEDIA / TIDAK VALID
   * =====================================================
   */

  return null;
}
