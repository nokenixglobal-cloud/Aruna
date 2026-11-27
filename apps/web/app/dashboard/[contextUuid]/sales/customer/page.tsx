//==========================================================
// apps/web/app/dashboard/[unitUuid]/sales/customer/page.tsx
//==========================================================

"use client";

import { useParams } from "next/navigation";

import {
  CustomersPage,
} from "@/shared/unit-features/customers";

export default function Page() {
  const params =
    useParams<{ unitUuid: string }>();

  const unitUuid =
    params?.unitUuid;

  if (!unitUuid) {
    return null;
  }

  return (
    <CustomersPage
      routeUnitUuid={unitUuid}
    />
  );
}