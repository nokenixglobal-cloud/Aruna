//=====================================================================
// apps\web\app\dashboard\[contextUuid]\products\[productId]\edit\page.tsx
//=====================================================================

"use client";

import { useParams } from "next/navigation";

import EditProduct from "@/shared/unit-features/products/products-edit/ProductsEdit";
import { useDashboard } from "@/app/dashboard/_core";

export default function ProductEditPage() {
  const params = useParams<{
    contextUuid: string;
    productId: string;
  }>();

  const contextUuid =
    params?.contextUuid;

  const productId =
    params?.productId;

  const {
    tenant,
    activeUnit,
  } = useDashboard();

  if (
    !contextUuid ||
    !productId
  ) {
    return null;
  }

  const API =
    process.env.NEXT_PUBLIC_API_URL!;

  if (
    tenant?.id ===
    contextUuid
  ) {
    return (
      <EditProduct
        mode="TENANT"
        tenantId={
          contextUuid
        }
        productId={
          productId
        }
        basePath={
          `/dashboard/${contextUuid}/persediaan`
        }
        apiEndpoint={
          `${API}/products`
        }
      />
    );
  }

  if (
    activeUnit?.id ===
    contextUuid
  ) {
    return (
      <EditProduct
        mode="UNIT"
        unitUuid={
          contextUuid
        }
        productId={
          productId
        }
        basePath={
          `/dashboard/${contextUuid}/persediaan`
        }
        apiEndpoint={
          `${API}/products`
        }
      />
    );
  }

  return null;
}