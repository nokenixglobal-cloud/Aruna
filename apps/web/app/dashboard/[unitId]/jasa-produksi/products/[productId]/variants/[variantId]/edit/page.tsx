//==================================================================================
// apps\web\app\dashboard\[unitId]\jasa-produksi\products\[productId]\variants\[variantId]\edit\page.tsx
//==================================================================================

import EditProductVariant from "@/components/company/units/products-master/EditProductVariant";

export default async function Page({
  params,
}: {
  params: Promise<{
    unitId: string;
    productId: string;
    variantId: string;
  }>;
}) {
  const { unitId, productId, variantId } = await params;

  return (
    <EditProductVariant
      unitId={unitId}
      productId={productId}
      variantId={variantId}
      basePath={`/dashboard/${unitId}/jasa-produksi`}
      apiEndpoint="/api/products"
    />
  );
}