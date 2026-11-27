//==========================================================================
// apps\web\shared\unit-features\products\products-create\ProductsCreate.tsx
//==========================================================================
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Package } from "lucide-react";

import { useDashboard } from "@/app/dashboard/_core/useDashboard";
import { getIcon } from "@/constants/icons";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ProductCategorySection from "../product-form/ProductCategorySection";
import ProductConfirmModal from "./components/ProductConfirmModal";
import ProductCreateFooter from "../product-form/ProductFormFooter";
import ProductCreateOverview from "../product-form/ProductFormOverview";
import ProductDescriptionSection from "../product-form/ProductDescriptionSection";
import ProductIdentitySection from "../product-form/ProductIdentitySection";
import ProductMediaSection from "../product-form/ProductMediaSection";
import ProductMultiUnitSection from "../product-form/ProductMultiUnitSection";
import ProductPricingSection from "../product-form/ProductPricingSection";
import ProductSupplierSection from "../product-form/ProductSupplierSection";

import { useProductCreateForm } from "./hooks/useProductCreateForm";
import { useProductMasters } from "./hooks/useProductMasters";

import {
  createProduct,
  uploadProductGallery,
  uploadProductVideo,
} from "./services/productCreate.service";

import { buildProductCreatePayload } from "./utils/productCreatePayload";
import { validateProductCreateForm } from "./utils/productCreateValidation";

import type {
  ProductCreateProps,
  SelectOption,
} from "./types/productCreate.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

export default function ProductsCreate({
  mode,
  tenantId,
  unitUuid,
  basePath,
  apiEndpoint,
}: ProductCreateProps) {
  const router = useRouter();
  const { showToast } = useDashboard();

  const [confirmOpen, setConfirmOpen] =
    useState(false);

  const {
    form,
    updateField,
    setCategory,
    setProductType,
    setProductMode,
    setBaseUnit,
    setMultiUnitEnabled,
    addMultiUnitRow,
    updateMultiUnitRow,
    removeMultiUnitRow,
  } = useProductCreateForm();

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

  /* =====================================================
     DERIVED DATA
  ===================================================== */

  const categories =
    categoriesMaster;

	const productTypes = useMemo<SelectOption[]>(
		() =>
			typesMaster
				.filter(
					(type) =>
						!form.categoryId ||
						type.product_category_configuration_id ===
							form.categoryId
				)
				.map((type) => ({
					value: type.id,
					label: type.name,
					icon: getIcon(type.icon),
				})),
		[
			typesMaster,
			form.categoryId,
		]
	);

  const selectedSupplier =
    useMemo(
      () =>
        suppliers.find(
          (supplier) =>
            supplier.supplier_uuid ===
            form.supplierId
        ),
      [
        suppliers,
        form.supplierId,
      ]
    );

  const selectedWarehouse =
    useMemo(
      () =>
        warehouseOptions.find(
          (warehouse) =>
            warehouse.value ===
            form.warehouseId
        ),
      [
        warehouseOptions,
        form.warehouseId,
      ]
    );

  const selectedShowcase =
    useMemo(
      () =>
        showcaseOptions.find(
          (showcase) =>
            showcase.value ===
            form.showcaseId
        ),
      [
        showcaseOptions,
        form.showcaseId,
      ]
    );

  const selectedCategory =
    useMemo(
      () =>
        categories.find(
          (category) =>
            category.id ===
            form.categoryId
        ),
      [
        categories,
        form.categoryId,
      ]
    );

  const selectedProductType =
    useMemo(
      () =>
        productTypes.find(
          (type) =>
            type.value ===
            form.productTypeId
        ),
      [
        productTypes,
        form.productTypeId,
      ]
    );

  /* =====================================================
     PROGRESS
  ===================================================== */

  const completedValues =
    Object.values(
      formCompletedFields(form)
    );

  const completed =
    completedValues.filter(
      Boolean
    ).length;

  const total =
    completedValues.length;

  const percentage =
    total > 0
      ? Math.round(
          (completed / total) * 100
        )
      : 0;

  const progress = {
    completed,
    total,
    percentage,
  };

  /* =====================================================
     VALIDATION
  ===================================================== */

  const validateBeforeConfirm =
    () => {
      const result =
        validateProductCreateForm(
          form,
          mode
        );

      if (!result.valid) {
        showToast(
          result.message,
          "error"
        );

        return false;
      }

      return true;
    };

  /* =====================================================
     OPEN CONFIRM
  ===================================================== */

  const handleSubmit = () => {
    if (!validateBeforeConfirm()) {
      return;
    }

    setConfirmOpen(true);
  };

  /* =====================================================
     CREATE PRODUCT
  ===================================================== */

  const handleCreateProduct =
    async () => {
      if (form.loading) {
        return;
      }

      const validation =
        validateProductCreateForm(
          form,
          mode
        );

      if (!validation.valid) {
        showToast(
          validation.message,
          "error"
        );

        setConfirmOpen(false);

        return;
      }

      updateField(
        "loading",
        true
      );

      try {
        const payload =
          buildProductCreatePayload(
            form,
            mode
          );

        const result =
          await createProduct({
            apiEndpoint,
            mode,
            tenantId,
            unitUuid,
            payload,
          });

        /*
         * Gallery upload mengikuti behavior original:
         * gagal upload gambar tidak membatalkan pembuatan
         * produk.
         */
        if (
          form.gallery.length > 0 &&
          result.id
        ) {
          await uploadProductGallery({
            apiBaseUrl:
              API_BASE_URL,
            productId:
              result.id,
            files:
              form.gallery,
          });
        }

        if (
          form.video &&
          result.id
        ) {
          const videoUrl =
            await uploadProductVideo({
              apiBaseUrl: API_BASE_URL,
              productId: result.id,
              file: form.video,
            });
        }

        showToast(
          "Produk berhasil dibuat",
          "success"
        );

        setConfirmOpen(false);

        router.push(
          `${basePath}/products`
        );
      } catch (error) {
        console.error(
          "CREATE PRODUCT ERROR:",
          error
        );

        const message =
          error instanceof Error
            ? error.message
            : "Gagal membuat produk";

        showToast(
          message,
          "error"
        );
      } finally {
        updateField(
          "loading",
          false
        );
      }
    };

  /* =====================================================
     BACK
  ===================================================== */

  const handleBack = () => {
    if (form.loading) {
      return;
    }

    router.back();
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="w-full space-y-6 px-2 pb-32 pt-6 md:px-4 md:pt-8">
        <PageHeader
          title="Tambah Produk"
          subtitle="Lengkapi informasi untuk menambahkan produk baru."
          icon={<Package size={24} />}
          className="mt-3"
          actions={
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={handleBack}
              disabled={form.loading}
            >
              Kembali
            </ActionButton>
          }
        />

        {/* =================================================
            OVERVIEW
        ================================================= */}

        <ProductCreateOverview
          progress={progress}
          completedFields={formCompletedFields(
            form
          )}
        />

        <div className="space-y-6 pb-24">
          {/* =================================================
              CATEGORY
          ================================================= */}

          <ProductCategorySection
            categories={categories}
            productTypes={productTypes}
            categoryId={form.categoryId}
            productTypeId={form.productTypeId}
            condition={form.condition}
            onCategoryChange={setCategory}
            onProductTypeChange={setProductType}
            onConditionChange={(value) => updateField("condition", value)}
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
						onNameChange={(value) => updateField("name", value)}
						onBrandChange={(value) => updateField("brand", value)}
						onSkuChange={(value) => updateField("sku", value)}
						onBarcodeChange={(value) => updateField("barcode", value)}
						onWeightChange={(value) => updateField("weight", value)}
						onProductModeChange={setProductMode}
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
              onBaseUnitChange={(value) => setBaseUnit(value)}
              onWeightChange={(value) => updateField("weight", value)}
              onCostPriceChange={(value) => updateField("costPrice", value)}
              onPriceChange={(value) => updateField("price", value)}
              onStockChange={(value) => updateField("stock", value)}
              onMinStockChange={(value) => updateField("minStock", value)}
              onWarehouseChange={(value) => updateField("warehouseId", value)}
              onShowcaseChange={(value) => updateField("showcaseId", value)}
              onMultiUnitChange={
                setMultiUnitEnabled
              }
              onFlashSaleChange={(enabled) => {
                updateField("useFlashSale", enabled);
                if (!enabled) {
                  updateField("discountPrice", "");
                  updateField("discountStartAt", "");
                  updateField("discountEndAt", "");
                }
              }}
              onSalePriceChange={(value) => updateField("discountPrice", value)}
              onSaleStartsAtChange={(value) => updateField("discountStartAt", value)}
              onSaleEndsAtChange={(value) => updateField("discountEndAt", value)}
            />
          )}

          {/* =================================================
              MULTI UNIT
          ================================================= */}

            {!form.useVariant &&
              form.useMultiUnit && (
              <ProductMultiUnitSection
                productUnits={productUnits}
                baseUnit={form.baseUnit}
                baseCostPrice={form.costPrice}
                multiUnits={form.multiUnits}
                onAdd={addMultiUnitRow}
                onUpdate={updateMultiUnitRow}
                onRemove={removeMultiUnitRow}
              />
            )}

          {/* =================================================
              SUPPLIER
          ================================================= */}

          <ProductSupplierSection
            supplierId={form.supplierId}
            suppliers={suppliers}
            selectedSupplier={selectedSupplier}
            onSupplierChange={(supplierId) => updateField("supplierId",supplierId || null)}
          />

          {/* =================================================
              MEDIA
          ================================================= */}

          <ProductMediaSection
            gallery={form.gallery}
            onGalleryChange={(gallery) =>
              updateField(
                "gallery",
                gallery
              )
            }
            video={form.video}
            onVideoChange={(video) =>
              updateField(
                "video",
                video
              )
            }
          />

          {/* =================================================
              DESCRIPTION
          ================================================= */}

          <ProductDescriptionSection
            shortDescription={form.shortDescription}
            description={form.description}
            onShortDescriptionChange={(value) => updateField("shortDescription",value)}
            onDescriptionChange={(value) => updateField("description",value)}
          />
        </div>

        {/* =================================================
            FOOTER
        ================================================= */}

        <ProductCreateFooter
          completed={progress.completed}
          total={progress.total}
          percentage={progress.percentage}
          loading={form.loading}
          onSubmit={handleSubmit}
        />
      </div>

      {/* ===================================================
          CONFIRM MODAL
      =================================================== */}

      <ProductConfirmModal
        open={confirmOpen}
        loading={form.loading}
        productName={form.name}
        categoryName={selectedCategory?.name}
        productTypeName={selectedProductType?.label}
        onClose={() => {if (!form.loading) {setConfirmOpen(false);}}}
        onConfirm={handleCreateProduct}
      />

      {/* ===================================================
          MASTER DATA LOADING
      =================================================== */}

      {masterLoading.categories ||
      masterLoading.types ||
      masterLoading.units ? (
        <div
          className="
            pointer-events-none
            fixed
            inset-x-0
            top-0
            z-[90]
            h-0.5
            overflow-hidden
            bg-[var(--surface-soft)]
          "
        >
          <div
            className="
              h-full
              w-1/3
              animate-pulse
              bg-[var(--brand-primary)]
            "
          />
        </div>
      ) : null}
    </div>
  );
}

/* =====================================================
   COMPLETED FIELDS
===================================================== */

function formCompletedFields(
  form: {
    categoryId: string;
    productTypeId: string;
    name: string;
    baseUnit?: string;
    useVariant: boolean;
    warehouseId?: string;
  }
) {
  return {
    category: Boolean(form.categoryId),
    productType: Boolean(form.productTypeId),
    name: Boolean(form.name.trim()),
    baseUnit: Boolean(form.baseUnit || form.useVariant),
    warehouse: Boolean(form.warehouseId || form.useVariant),
  };
}
