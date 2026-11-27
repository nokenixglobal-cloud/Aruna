//===========================================================================
// apps\web\app\dashboard\(company)\business-partners\customer-types\page.tsx
//===========================================================================

"use client";

import {
  CustomerTypesPage,
} from "@/shared/base-features/customer-types";

export default function CustomerTypesRoute() {
  return (
    <CustomerTypesPage
      mode="COMPANY"
    />
  );
}