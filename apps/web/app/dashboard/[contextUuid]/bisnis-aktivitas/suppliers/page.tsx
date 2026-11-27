//====================================================
//apps\web\app\dashboard\[contextUuid]\bisnis-aktivitas\suppliers\page.tsx
//====================================================

"use client";

import React from "react";
import { SuppliersPage } from "@/shared/base-features/supplier";
import { useDashboard } from "@/app/dashboard/_core";

interface SuppliersPageRouteProps {
  params: Promise<{
    contextUuid: string;
  }>;
}

export default function SuppliersPageRoute({
  params,
}: SuppliersPageRouteProps) {
  const { contextUuid } = React.use(params);
  const {tenant} = useDashboard();

  if (tenant?.id === contextUuid) {
    return (
      <SuppliersPage
        mode="TENANT"
        tenantId={contextUuid}
      />
    );
  }
  return null;
}