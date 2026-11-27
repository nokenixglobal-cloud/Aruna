//======================================================================
// apps/web/app/admin/users/components/UsersEmpty.tsx
//======================================================================

"use client";

import EmptyState from "@/components/ui/common/EmptyState";

interface UsersEmptyProps {
  search: string;
  role: string;
  status: string;
  kabupaten?: string;
}

export default function UsersEmpty({
  search,
  role,
  status,
  kabupaten,
}: UsersEmptyProps) {
  const isFiltering =
    search.trim() !== "" ||
    role !== "all" ||
    status !== "all" ||
    Boolean(kabupaten);

  return (
    <EmptyState
      variant="dashed"
      title={
        isFiltering
          ? "User Tidak Ditemukan"
          : "Belum Ada Data User"
      }
      description={
        isFiltering
          ? "Tidak ada pengguna yang sesuai dengan filter atau pencarian."
          : "Belum ada pengguna yang terdaftar di dalam sistem."
      }
    />
  );
}