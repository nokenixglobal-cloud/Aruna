//==================================================================================
// apps\web\shared\unit-features\products\products-edit\ProductsEdit.tsx
//==================================================================================

"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Package } from "lucide-react";
import { useDashboard } from "@/app/dashboard/_core/useDashboard";
import { getIcon } from "@/constants/icons";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ProductCategorySection from "../product-form/ProductCategorySection";
import ProductDescriptionSection from "../product-form/ProductDescriptionSection";
import ProductFormFooter from "../product-form/ProductFormFooter";
import ProductFormOverview from "../product-form/ProductFormOverview";
import ProductIdentitySection from "../product-form/ProductIdentitySection";
import ProductMediaSection from "../product-form/ProductMediaSection";
import ProductMultiUnitSection from "../product-form/ProductMultiUnitSection";
import ProductPricingSection from "../product-form/ProductPricingSection";
import ProductSupplierSection from "../product-form/ProductSupplierSection";
import ProductEditConfirmModal from "./components/ProductEditConfirmModal";
import { useProductEditForm } from "./hooks/useProductEditForm";
import { useProductMasters } from "../products-create/hooks/useProductMasters";
import { updateProduct, uploadProductGallery, uploadProductVideo } from "./services/productEdit.service";
import { buildProductEditPayload } from "./utils/productEditPayload";
import { validateProductCreateForm } from "../products-create/utils/productCreateValidation";
import type { ProductEditProps } from "./types/productEdit.types";
import type { SelectOption } from "../products-create/types/productCreate.types";
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

export default function ProductsEdit({
  mode,
  tenantId,
  unitUuid,
  productId,
  basePath,
  apiEndpoint,
}: ProductEditProps) {
  const router = useRouter();
  const { showToast } = useDashboard();
  const [confirmOpen, setConfirmOpen] = useState(false);

  /* =====================================================
     EDIT FORM
  ===================================================== */

  const {
    form,
    loading,
    error,
    existingGallery,
    existingVideoUrl,
    updateField,
    setCategory,
    setProductType,
    setProductMode,
    setBaseUnit,
    setMultiUnitEnabled,
    addMultiUnitRow,
    updateMultiUnitRow,
    removeMultiUnitRow,
    removeExistingGallery,
    setVideo,
    removeExistingVideo,
  } = useProductEditForm({
    apiEndpoint,
    productId,
    tenantId,
    unitUuid,
  });

  /* =====================================================
     MASTER DATA
  ===================================================== */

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
    warehouseId: form.warehouseId,
    apiBaseUrl: API_BASE_URL,
  });

  /* =====================================================
     DERIVED DATA
  ===================================================== */

  const categories = categoriesMaster;
  const productTypes =
    useMemo<SelectOption[]>(
      () =>
        typesMaster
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
          })),
      [
        typesMaster,
        form.categoryId,
      ],
    );

  const selectedSupplier =
    useMemo(
      () =>
        suppliers.find(
          (supplier) =>
            supplier.supplier_uuid ===
            form.supplierId,
        ),
      [
        suppliers,
        form.supplierId,
      ],
    );

  const selectedWarehouse =
    useMemo(
      () =>
        warehouseOptions.find(
          (warehouse) =>
            warehouse.value ===
            form.warehouseId,
        ),
      [
        warehouseOptions,
        form.warehouseId,
      ],
    );

  const selectedCategory =
    useMemo(
      () =>
        categories.find(
          (category) =>
            category.id ===
            form.categoryId,
        ),
      [
        categories,
        form.categoryId,
      ],
    );

  const selectedProductType =
    useMemo(
      () =>
        productTypes.find(
          (type) =>
            type.value ===
            form.productTypeId,
        ),
      [
        productTypes,
        form.productTypeId,
      ],
    );

  /* =====================================================
     PROGRESS
  ===================================================== */

  const completedFields = formCompletedFields(form);
  const completedValues = Object.values(completedFields,);
  const completed = completedValues.filter(Boolean,).length;
  const total = completedValues.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100,) : 0;
  const progress = {completed, total, percentage };

  /* =====================================================
     LOADING
  ===================================================== */

  const isSubmitting = Boolean(loading.submitting || form.loading,);
  const isLoadingProduct = Boolean(loading.product,);

  /* =====================================================
     VALIDATION
  ===================================================== */

  const validateBeforeConfirm =
    () => {
      const result = validateProductCreateForm(form, unitUuid ?? tenantId ?? "",);
      if (!result.valid) {showToast(result.message, "error",); return false;}
      return true;
    };

  /* =====================================================
     SUBMIT
  ===================================================== */

  const handleSubmit = () => {
    if (isSubmitting || 
      isLoadingProduct
    ) {
      return;
    }

    const valid = validateBeforeConfirm();
    if (!valid) {return;}
    setConfirmOpen(true);
  };

  /* =====================================================
     UPDATE PRODUCT
  ===================================================== */

  const handleUpdateProduct =
    async () => {
      if (
        isSubmitting ||
        isLoadingProduct
      ) {
        return;
      }

      const validation =
        validateProductCreateForm(
          form,
          unitUuid ?? tenantId ?? "",
        );

      if (!validation.valid) {
        showToast(
          validation.message,
          "error",
        );

        setConfirmOpen(false);

        return;
      }

      updateField(
        "loading",
        true,
      );

      try {
        const payload =
          buildProductEditPayload(
            form,
            {
              mode,
              tenantId,
              unitUuid,
            },
          );

        const result =
          await updateProduct({
            apiEndpoint,
            productId,
            tenantId,
            unitUuid,
            payload,
          });

        /*
         * Existing gallery tidak dikirim ulang.
         *
         * Hanya file baru yang di-upload.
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
          await uploadProductVideo({
            apiBaseUrl:
              API_BASE_URL,
            productId:
              result.id,
            file:
              form.video,
          });
        }

        showToast(
          "Produk berhasil diperbarui",
          "success",
        );

        setConfirmOpen(false);

        router.push(
          `${basePath}/products`,
        );
      } catch (error) {
        console.error(
          "UPDATE PRODUCT ERROR:",
          error,
        );

        const message =
          error instanceof Error
            ? error.message
            : "Gagal memperbarui produk";

        showToast(
          message,
          "error",
        );
      } finally {
        updateField(
          "loading",
          false,
        );
      }
    };

  /* =====================================================
     BACK
  ===================================================== */

  const handleBack = () => {
    if (isSubmitting) {
      return;
    }

    router.back();
  };

  /* =====================================================
     LOADING PRODUCT
  ===================================================== */

  if (isLoadingProduct) {
    return (
      <div className="min-h-screen bg-[var(--background)]">
        <div
          className="
            mx-auto
            flex
            min-h-[60vh]
            w-full
            max-w-7xl
            items-center
            justify-center
            px-4
            md:px-6
          "
        >
          <div className="text-center">
            <div
              className="
                mx-auto
                h-8
                w-8
                animate-spin
                rounded-full
                border-2
                border-[var(--border-soft)]
                border-t-[var(--brand-primary)]
              "
            />

            <p
              className="
                mt-3
                text-sm
                font-medium
                text-[var(--fg)]
              "
            >
              Memuat data produk...
            </p>

            <p
              className="
                mt-1
                text-xs
                text-[var(--text-soft)]
              "
            >
              Mohon tunggu sebentar.
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* =====================================================
     PRODUCT ERROR
  ===================================================== */

  if (error) {
    return (
      <div className="min-h-screen bg-[var(--background)]">
        <div className="w-full px-2 pt-4 md:px-4 md:pt-6">
          <PageHeader
            title="Edit Produk"
            subtitle="Perbarui informasi produk."
            icon={<Package size={24} />}
            actions={
              <ActionButton
                variant="outline"
                icon={ArrowLeft}
                onClick={handleBack}
                disabled={isSubmitting}
              >
                Kembali
              </ActionButton>
            }
          />
        </div>
        <div
          className="
            mx-auto
            flex
            min-h-[60vh]
            w-full
            max-w-7xl
            items-center
            justify-center
            px-4
            md:px-6
          "
        >
          <div
            className="
              w-full
              max-w-md
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              p-6
              text-center
            "
          >
            <p
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Gagal memuat produk
            </p>

            <p
              className="
                mt-2
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              {error}
            </p>

          </div>
        </div>
      </div>
    );
  }

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="w-full space-y-6 px-2 pb-32 pt-6 md:px-4 md:pt-8">
        <PageHeader
          title="Edit Produk"
          subtitle="Perbarui informasi dan pengaturan produk."
          icon={<Package size={24} />}
          className="mt-3"
          actions={
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={handleBack}
              disabled={isSubmitting}
            >
              Kembali
            </ActionButton>
          }
        />

        {/* =================================================
            OVERVIEW
        ================================================= */}

        <ProductFormOverview
          progress={progress}
          completedFields={
            completedFields
          }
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
            onNameChange={(value: string,) => updateField("name", value,)}
            onBrandChange={(value: string,) => updateField("brand", value,)}
            onSkuChange={(value: string,) => updateField("sku", value,)}
            onBarcodeChange={(value: string,) => updateField("barcode", value,)}
            onWeightChange={(value: string,) => updateField("weight", value,)}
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
              onBaseUnitChange={setBaseUnit}
              onWeightChange={(value: string,) => updateField("weight", value,)}
              onCostPriceChange={(value: string,) => updateField("costPrice", value,)}
              onPriceChange={(value: string,) => updateField("price", value,)}
              onStockChange={(value: string,) => updateField("stock", value,)}
              onMinStockChange={(value: string,) => updateField("minStock", value,)}
              onWarehouseChange={(value: string,) => {updateField("warehouseId", value,); updateField("showcaseId", "",);}}
              onShowcaseChange={(value: string,) => updateField("showcaseId", value,)}              
              onMultiUnitChange={setMultiUnitEnabled}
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
            form.useMultiUnit &&
            form.baseUnit && (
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
            onSupplierChange={(supplierId,) => updateField("supplierId", supplierId || null,)}
          />

          {/* =================================================
              MEDIA
          ================================================= */}

          <ProductMediaSection
            gallery={form.gallery}
            existingGallery={existingGallery}
            apiBaseUrl={API_BASE_URL}
            onGalleryChange={(gallery,) => updateField("gallery", gallery,)}
            onExistingGalleryRemove={removeExistingGallery}
            video={form.video}
            onVideoChange={setVideo}
            existingVideoUrl={existingVideoUrl}
            onExistingVideoRemove={removeExistingVideo}
          />

          {/* =================================================
              DESCRIPTION
          ================================================= */}

          <ProductDescriptionSection
            shortDescription={form.shortDescription}
            description={form.description}
            onShortDescriptionChange={(value,) => updateField("shortDescription", value,)}
            onDescriptionChange={(value,) => updateField("description", value,)}
          />
        </div>

        {/* =================================================
            FOOTER
        ================================================= */}

        <ProductFormFooter
          completed={progress.completed}
          total={progress.total}
          percentage={progress.percentage}
          loading={isSubmitting}
          onSubmit={handleSubmit}
        />
      </div>

      {/* ===================================================
          CONFIRM MODAL
      =================================================== */}

      <ProductEditConfirmModal
        open={confirmOpen}
        loading={isSubmitting}
        productName={form.name}
        categoryName={selectedCategory?.name}
        productTypeName={selectedProductType?.label}
        onClose={() => {if (!isSubmitting) {setConfirmOpen(false,);}}}
        onConfirm={handleUpdateProduct}
      />

      {/* ===================================================
          MASTER DATA LOADING
      =================================================== */}

      {(
        masterLoading.categories ||
        masterLoading.types ||
        masterLoading.units
      ) && (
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
      )}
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
  },
) {
  return {
    category: Boolean(form.categoryId,),
    productType: Boolean(form.productTypeId,),
    name: Boolean(form.name.trim(),),
    baseUnit: Boolean(form.baseUnit || form.useVariant,),
    warehouse: Boolean(form.warehouseId || form.useVariant,),
  };
}

