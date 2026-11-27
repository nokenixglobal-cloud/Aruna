//=========================================================================
//apps\web\app\dashboard\[contextUuid]\rfq-center\rfq-center\create\page.ts
//=========================================================================

"use client";

import { createElement, use } from "react";
import { useDashboard } from "@/app/dashboard/_core";
import { RFQCreatePage } from "@/shared/base-features/rfq-center";

type TenantRFQCreateRouteProps = {
  params: Promise<{ contextUuid: string }>;
};

export default function TenantRFQCreateRoute({ params }: TenantRFQCreateRouteProps) {
  const { contextUuid } = use(params);
  const { tenant } = useDashboard();

  if (!contextUuid || tenant?.id !== contextUuid) return null;

  return createElement(RFQCreatePage, {
    mode: "TENANT",
    tenantId: contextUuid,
  });
}
