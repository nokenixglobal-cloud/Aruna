//===================================================================
// apps\web\shared\unit-features\inventory\stock-out\components\StockOutItemPicker.tsx
//===================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { Plus } from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import type {
  StockOutProductOption,
  StockOutMode,
  StockOutWarehouse,
  StockOutFormItem,
} from "../types/stock-out.types";

interface ProductOption
  extends StockOutProductOption {
  product_id?: string;
  sku?: string | null;
}

interface StockOutItemPickerProps {
  mode: StockOutMode;
  tenantId?: string;
  unitUuid?: string;
  items: StockOutFormItem[];
  warehouses: StockOutWarehouse[];
  loadingWarehouses?: boolean;
  selectedProduct: ProductOption | null;
  warehouseId: string;
  onWarehouseChange: (
    value: string
  ) => void;

  onProductChange: (
    product: ProductOption | null
  ) => void;

  onAdd: () => void;
}

interface RawUnit {
  unit_id?: string | null;
  name?: string | null;
  symbol?: string | null;
  conversion?: number | string | null;
  price?: number | string | null;
  cost_price?: number | string | null;
  barcode?: string | null;
  is_base?: boolean;
}

interface RawStock {
  warehouse_id?: string | null;
  warehouse_name?: string | null;
  qty?: number | string | null;
  quantity?: number | string | null;
  available_quantity?: number | string | null;
}

interface RawVariant {
  id?: string | null;
  product_id?: string | null;
  name?: string | null;
  sku?: string | null;
  barcode?: string | null;
  cost_price?: number | string | null;
  units?: RawUnit[];
  stocks?: RawStock[];
}

interface RawProduct {
  id: string;
  name: string;
  barcode?: string | null;
  sku?: string | null;
  cost_price?: number | string | null;
  base_unit_id?: string | null;
  variants?: RawVariant[];
  units?: RawUnit[];
  stocks?: RawStock[];
}

export default function StockOutItemPicker({
  mode,
  tenantId,
  unitUuid,
  items,
  warehouses,
  loadingWarehouses = false,
  selectedProduct,
  warehouseId,
  onWarehouseChange,
  onProductChange,
  onAdd,
}: StockOutItemPickerProps) {
  const [products, setProducts] =
    useState<RawProduct[]>([]);

  const [loadingProducts, setLoadingProducts] =
    useState(false);

  // ============================================================
  // PRODUCT URL
  // ============================================================

  const productFetchUrl = useMemo(
    () =>
      mode === "TENANT"
        ? `/api/products?tenant_id=${encodeURIComponent(
            tenantId ?? ""
          )}`
        : `/api/products?unit_uuid=${encodeURIComponent(
            unitUuid ?? ""
          )}`,
    [
      mode,
      tenantId,
      unitUuid,
    ]
  );

  // ============================================================
  // FETCH PRODUCTS
  // ============================================================

  useEffect(() => {
    if (!warehouseId) {
      setProducts([]);
      onProductChange(null);
      return;
    }

    let active = true;

    const loadProducts = async () => {
      try {
        setLoadingProducts(true);

        const response = await fetch(
          productFetchUrl,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(
            "Gagal mengambil produk."
          );
        }

        const result =
          await response.json();

        const data =
          Array.isArray(result?.items)
            ? result.items
            : Array.isArray(result?.data)
            ? result.data
            : Array.isArray(result)
            ? result
            : [];

        if (active) {
          setProducts(data);
        }
      } catch {
        if (active) {
          setProducts([]);
        }
      } finally {
        if (active) {
          setLoadingProducts(false);
        }
      }
    };

    loadProducts();

    return () => {
      active = false;
    };
  }, [
    productFetchUrl,
    warehouseId,
    onProductChange,
  ]);

  // ============================================================
  // HELPERS
  // ============================================================

  const normalizeNumber = (
    value: unknown
  ) => {
    const number =
      Number(value ?? 0);

    return Number.isFinite(number)
      ? number
      : 0;
  };

  const getStockQuantity = (
    stocks: RawStock[] | undefined
  ) => {
    if (!Array.isArray(stocks)) {
      return 0;
    }

    const stock =
      stocks.find(
        (item) =>
          item.warehouse_id ===
          warehouseId
      );

    if (!stock) {
      return 0;
    }

    return normalizeNumber(
      stock.available_quantity ??
        stock.qty ??
        stock.quantity ??
        0
    );
  };

  // ============================================================
  // FLATTEN PRODUCT
  // ============================================================

  const productOptions =
    useMemo<ProductOption[]>(
      () => {
        const result: ProductOption[] =
          [];

        products.forEach(
          (product) => {
            const variants =
              Array.isArray(
                product.variants
              )
                ? product.variants
                : [];

            // ==================================================
            // PRODUCT WITH VARIANT
            // ==================================================

            if (
              variants.length > 0
            ) {
              variants.forEach(
                (variant) => {
                  if (!variant.id) {
                    return;
                  }

                  const variantStocks =
                    Array.isArray(
                      variant.stocks
                    )
                      ? variant.stocks
                      : [];

                  const warehouseStock =
                    variantStocks.find(
                      (stock) =>
                        stock.warehouse_id ===
                        warehouseId
                    );

                  if (
                    variantStocks.length >
                      0 &&
                    !warehouseStock
                  ) {
                    return;
                  }

                  const stockQuantity =
                    getStockQuantity(
                      variantStocks
                    );

                  if (
                    stockQuantity <= 0
                  ) {
                    return;
                  }

                  const variantUnits =
                    Array.isArray(
                      variant.units
                    )
                      ? variant.units
                      : [];

                  const baseUnit =
                    variantUnits.find(
                      (unit) =>
                        unit.is_base ===
                        true
                    ) ??
                    variantUnits.find(
                      (unit) =>
                        unit.unit_id ===
                        product.base_unit_id
                    ) ??
                    variantUnits.find(
                      (unit) =>
                        Number(
                          unit.conversion
                        ) === 1
                    );

                  if (!baseUnit) {
                    return;
                  }

                  const costPrice =
                    Number(
                      baseUnit.cost_price ??
                        variant.cost_price ??
                        product.cost_price ??
                        0
                    );

                  result.push({
                    id: `${product.id}:${variant.id}`,
                    product_id: product.id,
                    name: product.name,
                    sku: variant.sku ?? product.sku ?? null,
                    barcode: baseUnit.barcode ?? null,
                    product_barcode: product.barcode ?? null,
                    variant_id: variant.id,
                    variant_name: variant.name ?? null,
                    variant_barcode: variant.barcode ?? null,
                    base_unit_id: baseUnit.unit_id ?? product.base_unit_id ?? null,
                    unit_id: baseUnit.unit_id ?? null,
                    unit_name: baseUnit.name ?? null,
                    unit_symbol: baseUnit.symbol ?? null,
                    unit_barcode: baseUnit.barcode ?? null,
                    cost_price: costPrice,
                    cost_per_unit: costPrice,
                    stock_quantity: stockQuantity,
                  });
                }
              );

              return;
            }

            // ==================================================
            // PRODUCT WITHOUT VARIANT
            // ==================================================

            const productUnits =
              Array.isArray(
                product.units
              )
                ? product.units
                : [];

            const baseUnit =
              productUnits.find(
                (unit) =>
                  unit.is_base ===
                  true
              ) ??
              productUnits.find(
                (unit) =>
                  Number(
                    unit.conversion
                  ) === 1
              );

            if (!baseUnit) {
              return;
            }

            const productStocks =
              Array.isArray(
                product.stocks
              )
                ? product.stocks
                : [];

            const warehouseStock =
              productStocks.find(
                (stock) =>
                  stock.warehouse_id ===
                  warehouseId
              );

            if (
              productStocks.length >
                0 &&
              !warehouseStock
            ) {
              return;
            }

            const stockQuantity =
              getStockQuantity(
                productStocks
              );

            if (
              stockQuantity <= 0
            ) {
              return;
            }

            const costPrice =
              Number(
                baseUnit.cost_price ??
                  product.cost_price ??
                  0
              );

            result.push({
              id: product.id,
              product_id: product.id,
              name: product.name,
              sku: product.sku ?? null,
              barcode: baseUnit.barcode ?? product.barcode ?? null,
              product_barcode: product.barcode ?? null,
              variant_id: null,
              variant_name: null,
              variant_barcode: null,
              base_unit_id: baseUnit.unit_id ?? product.base_unit_id ?? null,
              unit_id: baseUnit.unit_id ?? product.base_unit_id ?? null,
              unit_name: baseUnit.name ?? null,
              unit_symbol: baseUnit.symbol ?? null,
              unit_barcode: baseUnit.barcode ?? product.barcode ?? null,
              cost_price: costPrice,
              cost_per_unit: costPrice,
              stock_quantity: stockQuantity,
            });
          }
        );

        return result;
      },
      [
        products,
        warehouseId,
      ]
    );

  // ============================================================
  // AVAILABLE PRODUCT OPTIONS
  // ============================================================

  const availableProductOptions =
    useMemo(() => {
      return productOptions.filter(
        (product) => {
          return !items.some(
            (item) =>
              item.product_id ===
                (product.product_id ??
                  product.id.split(":")[0]) &&
              (item.variant_id ??
                null) ===
                (product.variant_id ??
                  null)
          );
        }
      );
    }, [
      productOptions,
      items,
    ]);

  // ============================================================
  // PRODUCT CHANGE
  // ============================================================

  const handleProductChange = (
    value: string,
    item?: any
  ) => {
    if (!item) {
      onProductChange(null);
      return;
    }

    onProductChange(
      item as ProductOption
    );
  };

  // ============================================================
  // ADD
  // ============================================================

  const canAdd =
    !!selectedProduct &&
    !!warehouseId &&
    Number(
      selectedProduct.stock_quantity ??
        0
    ) > 0;

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <GlassCard
      className="
        overflow-hidden
        rounded-3xl
        p-6
        md:p-8
      "
    >
      <FormSection title="Tambah Item">
        <div className="space-y-5">

          {/* GUDANG & PRODUK */}

          <div className="grid gap-4 md:grid-cols-2">

            <SearchableSelect
              label="Gudang"
              value={warehouseId}
              onChange={(value) => onWarehouseChange(String(value))}
              options={warehouses.map((warehouse) => ({label: warehouse.name, value: warehouse.id,}))}
              placeholder={loadingWarehouses ? "Memuat gudang..." : "Pilih Gudang"}
              disabled={loadingWarehouses}
            />

            <SearchableSelect
              label="Produk"
              value={selectedProduct?.id ?? ""}
              options={availableProductOptions as any[]}
              valueKey="id"
              labelKey="name"
              searchKeys={[
                "barcode",
                "product_barcode",
                "variant_barcode",
                "unit_barcode",
                "sku",
                "variant_name",
              ]}
              searchPlaceholder="Cari nama atau barcode..."
              emptyMessage={
                loadingProducts
                  ? "Memuat produk..."
                  : "Produk tidak ditemukan"
              }
              placeholder={
                warehouseId
                  ? "Pilih produk"
                  : "Pilih gudang terlebih dahulu"
              }
              disabled={
                !warehouseId ||
                loadingProducts
              }
              onChange={
                handleProductChange
              }
            />
          </div>

          {/* DETAIL PRODUK */}

          {selectedProduct && (
            <div
              className="
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-4
              "
            >
              <div className="mb-3">
                <p className="text-sm font-semibold text-[var(--fg)]">
                  Detail Produk
                </p>

                <p className="mt-0.5 text-xs text-[var(--text-soft)]">
                  Informasi produk dan satuan dasar
                  yang akan digunakan pada Stock Out.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">

                <div>
                  <p className="text-[11px] font-medium text-[var(--text-soft)]">
                    Produk
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[var(--fg)]">
                    {selectedProduct.name ||
                      "-"}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[var(--text-soft)]">
                    Barcode Satuan Dasar
                  </p>

                  <p className="mt-1 text-sm text-[var(--fg)]">
                    {selectedProduct.unit_barcode ||
                      selectedProduct.barcode ||
                      "-"}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[var(--text-soft)]">
                    Variant
                  </p>

                  <p className="mt-1 text-sm text-[var(--fg)]">
                    {selectedProduct.variant_name ||
                      "-"}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[var(--text-soft)]">
                    Satuan Dasar
                  </p>

                  <p className="mt-1 text-sm text-[var(--fg)]">
                    {selectedProduct.unit_name ||
                      selectedProduct.unit_symbol ||
                      "-"}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[var(--text-soft)]">
                    Stock Tersedia
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[var(--fg)]">
                    {Number(
                      selectedProduct.stock_quantity ??
                        0
                    ).toLocaleString(
                      "id-ID"
                    )}
                  </p>
                </div>

              </div>
            </div>
          )}

          {/* VALIDATION */}

          {!warehouseId && (
            <div
              className="
                rounded-lg
                border
                border-amber-200
                bg-amber-50
                px-4
                py-3
                text-xs
                text-amber-800
              "
            >
              Pilih gudang terlebih dahulu
              sebelum memilih produk.
            </div>
          )}

          {/* ACTION */}

				<div className="flex justify-end">
					<ActionButton
						variant="primary"
						icon={<Plus size={17} />}
						onClick={onAdd}
						disabled={!canAdd}
					>
						Tambah Item
					</ActionButton>
				</div>

        </div>
      </FormSection>
    </GlassCard>
  );
}