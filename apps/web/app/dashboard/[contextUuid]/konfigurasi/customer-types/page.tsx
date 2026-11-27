//=======================================================
// apps\web\app\dashboard\[contextUuid]\konfigurasi\customer-types\page.tsx
//=======================================================

"use client";

import React from "react";

import {
  CustomerTypesPage,
} from "@/shared/base-features/customer-types";

import {
  useDashboard,
} from "@/app/dashboard/_core";

interface CustomerTypesPageRouteProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

export default function CustomerTypesPageRoute({
  params,
}: CustomerTypesPageRouteProps) {
  const { contextUuid } =
    React.use(params);

  const {
    tenant,
    company,
    activeUnit,
  } = useDashboard();

  /*
   * =====================================================
   * TENANT
   *
   * /dashboard/{tenantUuid}/customer-types
   * =====================================================
   */

  if (
    tenant?.id === contextUuid
  ) {
    return (
      <CustomerTypesPage
        mode="TENANT"
        tenantId={contextUuid}
      />
    );
  }

  /*
   * =====================================================
   * UNIT
   *
   * Unit hanya READ ONLY terhadap
   * Customer Type milik Company.
   *
   * /dashboard/{unitUuid}/customer-types
   * =====================================================
   */

  if (
    activeUnit?.id === contextUuid &&
    company?.company_uuid
  ) {
    return (
      <CustomerTypesPage
        mode="COMPANY"
        companyId={company.company_uuid}
        unitUuid={contextUuid}
        readOnly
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
