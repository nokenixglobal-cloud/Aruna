//======================================================================
// apps\web\app\dashboard\(company)\business-partners\suppliers\page.tsx
//======================================================================

"use client";

import {
  SuppliersPage,
} from "@/shared/base-features/supplier";

export default function CompanySuppliersPage() {
  return (
    <SuppliersPage
      mode="COMPANY"
    />
  );
}