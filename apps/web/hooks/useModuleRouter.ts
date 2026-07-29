//===========================================
// D:\aruna\apps\web\hooks\useModuleRouter.ts
//===========================================

"use client";

import { useParams, usePathname, useRouter } from "next/navigation";

export function useModuleRouter(module: string) {
  const router = useRouter();
  const pathname = usePathname();
  const { unitId } = useParams<{ unitId: string }>();

  // 🔥 DETEKSI KONTEXT
  const isJasaProduksi = pathname.includes("jasa-produksi");

  const basePath = isJasaProduksi
    ? `/dashboard/${unitId}/jasa-produksi`
    : `/dashboard/${unitId}`;

  // 🔥 GENERATOR ROUTE
  const goToList = () => {
    router.push(`${basePath}/${module}`);
  };

  const goToCreate = () => {
    router.push(`${basePath}/${module}/create`);
  };

  const goToDetail = (id: string) => {
    router.push(`${basePath}/${module}/${id}`);
  };

  const goToEdit = (id: string) => {
    router.push(`${basePath}/${module}/${id}/edit`);
  };

  return {
    basePath,
    goToList,
    goToCreate,
    goToDetail,
    goToEdit,
  };
}