//==============================================================================================
// apps/web/shared/unit-features/products/product-preview/ProductsPreview.tsx
//==============================================================================================

"use client";

import {
  ArrowLeft,
  Edit3,
  Loader2,
  Package,
} from "lucide-react";

import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import { getIcon } from "@/constants/icons";

import ProductCategorySection from "../product-form/ProductCategorySection";
import ProductDescriptionSection from "../product-form/ProductDescriptionSection";
import ProductIdentitySection from "../product-form/ProductIdentitySection";
import ProductMediaSection from "../product-form/ProductMediaSection";
import ProductMultiUnitSection from "../product-form/ProductMultiUnitSection";
import ProductPricingSection from "../product-form/ProductPricingSection";
import ProductSupplierSection from "../product-form/ProductSupplierSection";

import { useProductMasters } from "../products-create/hooks/useProductMasters";

import useProductPreview from "./hooks/useProductPreview";

import type {
  ProductPreviewProps,
} from "./types/productPreview.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

export default function ProductsPreview({
  mode,
  tenantId,
  unitUuid,
  productId,
  basePath,
  apiEndpoint,
}: ProductPreviewProps) {
  const router = useRouter();

  // =====================================================
  // CONTEXT VALIDATION
  // =====================================================

  const contextId =
    mode === "TENANT"
      ? tenantId
      : unitUuid;

  // =====================================================
  // PRODUCT PREVIEW
  // =====================================================

  const {
    product,
    loading,
    error,
  } = useProductPreview({
    mode,
    tenantId,
    unitUuid,
    productId,
    apiEndpoint,
  });

  // =====================================================
  // MASTER DATA
  // =====================================================

  const {
    productUnits,
    categoriesMaster,
    typesMaster,
    warehouseOptions,
    showcaseOptions,
    suppliers,
    brandOptions,
    loading: masterLoading,
  } = useProductMasters({
    mode,
    tenantId,
    unitUuid,
    apiBaseUrl: API_BASE_URL,
  });

  // =====================================================
  // HANDLERS
  // =====================================================

  const handleBack = () => {
    router.push(`${basePath}/products`);
  };

  const handleEdit = () => {
    router.push(
      `${basePath}/products/${productId}/edit`,
    );
  };

  // =====================================================
  // CONTEXT INVALID
  // =====================================================

  if (!contextId || !productId) {
    return null;
  }

  // =====================================================
  // LOADING
  // =====================================================

  if (
    loading ||
    masterLoading.categories ||
    masterLoading.types ||
    masterLoading.units ||
    masterLoading.warehouses ||
    masterLoading.showcases
  ) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-[var(--text-soft)]">
          <Loader2
            size={18}
            className="animate-spin"
          />

          Memuat detail produk...
        </div>
      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error) {
    return (
      <div className="min-h-screen space-y-6 px-2 pb-10 pt-4 md:px-4">
        <PageHeader
          title="Detail Produk"
          subtitle="Informasi produk tidak dapat dimuat."
          icon={<Package size={24} />}
          actions={
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={handleBack}
            >
              Kembali
            </ActionButton>
          }
        />
        <div className="mx-auto w-full max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
          {error}
        </div>
      </div>
    );
  }

  // =====================================================
  // EMPTY
  // =====================================================

  if (!product) {
    return (
      <div className="min-h-screen space-y-6 px-2 pb-10 pt-4 md:px-4">
        <PageHeader
          title="Detail Produk"
          subtitle="Produk yang diminta tidak tersedia."
          icon={<Package size={24} />}
          actions={
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={handleBack}
            >
              Kembali
            </ActionButton>
          }
        />
        <div className="mx-auto w-full max-w-3xl py-6 text-center text-sm text-[var(--text-soft)]">
          Produk tidak ditemukan.
        </div>
      </div>
    );
  }

  // =====================================================
  // PRODUCT DATA
  // =====================================================

  const {
    form,
    existingGallery,
    existingVideoUrl,
  } = product;

  // =====================================================
  // DERIVED MASTER DATA
  // =====================================================

  const categories = categoriesMaster;

  const productTypes = typesMaster
    .filter(
      (type) =>
        !form.categoryId ||
        type.product_category_configuration_id ===
          form.categoryId,
    )
    .map((type) => ({
      value: type.id,
      label: type.name,
      icon: getIcon(type.icon),
    }));

  const selectedSupplier = suppliers.find(
    (supplier) =>
      supplier.supplier_uuid ===
      form.supplierId,
  );

  const selectedWarehouse =
    warehouseOptions.find(
      (warehouse) =>
        warehouse.value ===
        form.warehouseId,
    );

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen bg-[var(--background)]">

      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <div className="w-full px-2 pt-4 md:px-4 md:pt-6">
        <PageHeader
          title={form.name || "Produk"}
          subtitle="Lihat dan tinjau seluruh informasi produk."
          badge="Detail Produk"
          icon={
            <Package
              size={28}
              strokeWidth={2}
            />
          }
          gradient
          bottomBorder
          actions={
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={handleBack}
              size="sm"
            >
              Kembali
            </ActionButton>
          }
        />
      </div>

      {/* =================================================
          CONTENT
      ================================================= */}

      <main className="w-full px-2 pb-32 pt-6 md:px-4 md:pt-8">
        <div className="space-y-6">

          {/* =================================================
              CATEGORY
          ================================================= */}

          <ProductCategorySection
            categories={categories}
            productTypes={productTypes}
            categoryId={form.categoryId}
            productTypeId={form.productTypeId}
            condition={form.condition}
            onCategoryChange={() => {}}
            onProductTypeChange={() => {}}
            onConditionChange={() => {}}
            readOnly
          />

          {/* =================================================
              IDENTITY
          ================================================= */}

          <ProductIdentitySection
            name={form.name}
            brand={form.brand}
            sku={form.sku}
            barcode={form.barcode}
            weight={form.weight}
            useVariant={form.useVariant}
            brandOptions={brandOptions}
            onNameChange={() => {}}
            onBrandChange={() => {}}
            onSkuChange={() => {}}
            onBarcodeChange={() => {}}
            onWeightChange={() => {}}
            onProductModeChange={() => {}}
            readOnly
          />

          {/* =================================================
              PRICING / INVENTORY
          ================================================= */}

          {!form.useVariant && (
            <ProductPricingSection
              baseUnit={form.baseUnit}
              weight={form.weight}
              costPrice={form.costPrice}
              price={form.price}
              stock={form.stock}
              minStock={form.minStock}
              warehouseId={form.warehouseId}
              warehouseOptions={warehouseOptions}
              showcaseId={form.showcaseId}
              showcaseOptions={showcaseOptions}
              productUnits={productUnits}
              useMultiUnit={form.useMultiUnit}
              useFlashSale={Boolean(form.useFlashSale)}
              salePrice={form.discountPrice}
              saleStartsAt={form.discountStartAt}
              saleEndsAt={form.discountEndAt}
              selectedWarehouse={selectedWarehouse}
              onBaseUnitChange={() => {}}
              onWeightChange={() => {}}
              onCostPriceChange={() => {}}
              onPriceChange={() => {}}
              onStockChange={() => {}}
              onMinStockChange={() => {}}
              onWarehouseChange={() => {}}
              onShowcaseChange={() => {}}
              onMultiUnitChange={() => {}}
              onFlashSaleChange={() => {}}
              onSalePriceChange={() => {}}
              onSaleStartsAtChange={() => {}}
              onSaleEndsAtChange={() => {}}
              readOnly
            />
          )}

          {/* =================================================
              MULTI UNIT
          ================================================= */}

          {!form.useVariant &&
            form.useMultiUnit &&
            form.baseUnit && (
              <ProductMultiUnitSection
                baseUnit={form.baseUnit}
                productUnits={productUnits}
                multiUnits={form.multiUnits}
                onAdd={() => {}}
                onUpdate={() => {}}
                onRemove={() => {}}
                readOnly
              />
            )}

          {/* =================================================
              SUPPLIER
          ================================================= */}

          <ProductSupplierSection
            supplierId={form.supplierId}
            suppliers={suppliers}
            selectedSupplier={selectedSupplier}
            onSupplierChange={() => {}}
            readOnly
          />

          {/* =================================================
              MEDIA
          ================================================= */}

          <ProductMediaSection
            gallery={[]}
            existingGallery={existingGallery}
            onGalleryChange={() => {}}
            onExistingGalleryRemove={() => {}}
            video={null}
            onVideoChange={() => {}}
            existingVideoUrl={existingVideoUrl}
            onExistingVideoRemove={() => {}}
            readOnly
            apiBaseUrl={API_BASE_URL}
          />

          {/* =================================================
              DESCRIPTION
          ================================================= */}

          <ProductDescriptionSection
            shortDescription={form.shortDescription}
            description={form.description}
            onShortDescriptionChange={() => {}}
            onDescriptionChange={() => {}}
            readOnly
          />

          {/* =================================================
              STICKY ACTION CARD
          ================================================= */}

          <div className="sticky bottom-4 z-30">
            <GlassCard
              className="
                border-[var(--border-soft)]
                bg-[var(--card)]
                px-3
                py-4
                shadow-lg
                backdrop-blur-xl
                sm:py-5
              "
            >
              <div
                className="
                  flex
                  items-center
                  justify-between
                  gap-3
                "
              >

                {/* =================================================
                    ACTION INFO
                ================================================= */}

                <div
                  className="
                    hidden
                    min-w-0
                    items-center
                    gap-2.5
                    sm:flex
                  "
                >
                  <span
                    className="
                      flex
                      h-8
                      w-8
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-[var(--brand-primary-soft)]
                      text-[var(--primary)]
                    "
                  >
                    <Edit3
                      size={16}
                      strokeWidth={1.8}
                    />
                  </span>

                  <div className="min-w-0">
                    <p
                      className="
                        text-xs
                        font-semibold
                        text-[var(--fg)]
                      "
                    >
                      Kelola produk
                    </p>

                    <p
                      className="
                        mt-0.5
                        text-[10px]
                        leading-4
                        text-[var(--text-soft)]
                      "
                    >
                      Kembali ke daftar atau ubah
                      informasi produk.
                    </p>
                  </div>
                </div>

                {/* =================================================
                    ACTION BUTTONS
                ================================================= */}

                <div
                  className="
                    ml-auto
                    flex
                    w-full
                    shrink-0
                    items-center
                    justify-end
                    gap-2
                    sm:w-auto
                  "
                >
                  <ActionButton
                    icon={Edit3}
                    onClick={handleEdit}
                    size="sm"
                    className="
                      min-w-0
                      flex-1
                      justify-center
                      sm:min-w-[140px]
                      sm:flex-none
                    "
                  >
                    Edit Produk
                  </ActionButton>
                </div>

              </div>
            </GlassCard>
          </div>

        </div>
      </main>
    </div>
  );
}

