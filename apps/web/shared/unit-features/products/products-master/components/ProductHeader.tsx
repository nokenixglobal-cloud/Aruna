//====================================================================================
// apps\web\shared\unit-features\products\ProductsMaster\components\ProductHeader.tsx
//====================================================================================

"use client";

import {
  Layers3,
  PackagePlus,
  Upload,
} from "lucide-react";
import { useRouter } from "next/navigation";

import ActionButton from "@/components/ui/buttons/ActionButton";
import PageHeader from "@/components/ui/common/PageHeader";
import ProductImportExcel from "@/shared/unit-features/products/ProductImportExcel";

interface ProductHeaderProps {
  mode: "TENANT" | "UNIT";
  tenantId?: string;
  unitUuid?: string;
  basePath: string;
  apiEndpoint: string;
  onRefresh: () => void;
  productType: "SIMPLE" | "VARIANT";
}

export default function ProductHeader({
  mode,
  tenantId,
  unitUuid,
  basePath,
  apiEndpoint,
  onRefresh,
  productType,
}: ProductHeaderProps) {
  const router = useRouter();

  const isVariant = productType === "VARIANT";

  return (
    <PageHeader
      title={
        isVariant
          ? "Product Variant"
          : "Product Simple"
      }
      subtitle={
        isVariant
          ? "Kelola produk, varian, harga, stok, dan status publikasi."
          : "Kelola produk, harga, stok, unit, dan status publikasi."
      }
      icon={
        isVariant ? (
          <Layers3 size={24} />
        ) : (
          <PackagePlus size={24} />
        )
      }
      gradient
      className="mt-3"
      actions={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <ProductImportExcel
            mode={mode}
            tenantId={tenantId}
            unitUuid={unitUuid}
            apiEndpoint={apiEndpoint}
            onSuccess={onRefresh}
          />

          <ActionButton
            variant="outline"
            icon={<Upload size={15} />}
            onClick={() => {
              window.open(
                `${apiEndpoint}/tools/products-template`,
                "_blank"
              );
            }}
            className="
              h-9
              min-h-9
              rounded-xl
              px-3
              text-xs
              font-medium
              shadow-none
              [&_svg]:shrink-0
            "
          >
            Template
          </ActionButton>
        </div>
      }
    />
  );
}