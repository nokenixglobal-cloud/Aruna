//======================================================================
// apps/web/app/admin/tenants-company/components/TenantsCompanyEmpty.tsx
//======================================================================

"use client";

import EmptyState from "@/components/ui/common/EmptyState";

interface Props {
  search: string;
  status: string;
  kabupatenId: string;
}

export default function TenantsCompanyEmpty({
  search,
  status,
  kabupatenId,
}: Props) {
  const filtered =
    search.trim() !== "" ||
    status !== "all" ||
    Boolean(kabupatenId);

  return filtered ? (
    <EmptyState
      variant="dashed"
      title="Tenant Company Tidak Ditemukan"
      description="Tidak ada data tenant company yang sesuai dengan filter yang dipilih."
    />
  ) : (
    <EmptyState
      variant="dashed"
      title="Belum Ada Tenant Company"
      description="Belum ada data tenant company yang terdaftar di sistem."
    />
  );
}
