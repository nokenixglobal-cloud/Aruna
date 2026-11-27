//======================================================================
// apps/web/app/admin/tenants-company/components/TenantsCompanyStatus.tsx
//======================================================================

"use client";

import StatusPill from "@/components/ui/common/StatusPill";

import type {
  TenantCompany,
} from "../types/tenantsCompany.types";

interface Props {
  status: TenantCompany["status"];
}

export default function TenantsCompanyStatus({
  status,
}: Props) {

  switch (status) {

    case "Aktif":
      return (
        <StatusPill
          color="green"
        >
          Aktif
        </StatusPill>
      );

    case "Tidak Aktif":
      return (
        <StatusPill
          color="red"
        >
          Tidak Aktif
        </StatusPill>
      );

    case "Menunggu Approval":
      return (
        <StatusPill
          color="orange"
        >
          Menunggu Approval
        </StatusPill>
      );

    default:
      return (
        <StatusPill
          color="gray"
        >
          Unknown
        </StatusPill>
      );

  }

}