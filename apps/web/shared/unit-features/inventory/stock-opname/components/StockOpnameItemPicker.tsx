//=================================================================================
// apps/web/shared/unit-features/inventory/stock-opname/components/StockOpnameItemPicker.tsx
//=================================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Boxes,
  ClipboardList,
  Layers3,
  Package,
  Plus,
  Ruler,
} from "lucide-react";
import DatePicker from "@/components/ui/forms/DatePicker";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import FormSection from "@/components/ui/forms/FormSection";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import type {
  StockOpnameFormItem,
  StockOpnameMode,
  StockOpnameProductOption,
  StockOpnameWarehouse,
} from "../types/stock-opname.types";

// ============================================================================
// TYPES
// ============================================================================

interface StockOpnameItemPickerProps {
  mode: StockOpnameMode;
  tenantId?: string;
  unitUuid?: string;

  items: StockOpnameFormItem[];

  warehouses: StockOpnameWarehouse[];
  loadingWarehouses?: boolean;

  selectedProduct:
    | StockOpnameProductOption
    | null;
	opnameDate: string;
  warehouseId: string;
	onOpnameDateChange: (value: string) => void;
  onWarehouseChange: (value: string) => void;

  onProductChange: (
    product:
      | StockOpnameProductOption
      | null,
  ) => void;

  onAdd: () => void;
}

interface RawUnit {
  unit_id?: string | null;
  name?: string | null;
  symbol?: string | null;
  conversion?: number | string | null;
  cost_price?: number | string | null;
  price?: number | string | null;
  barcode?: string | null;
  is_base?: boolean;
}

interface RawStock {
  warehouse_id?: string | null;
  warehouse_name?: string | null;
  qty?: number | string | null;
  quantity?: number | string | null;
  stock_quantity?: number | string | null;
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

// ============================================================================
// HELPERS
// ============================================================================

const normalizeNumber = (
  value: unknown,
): number => {
  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : 0;
};

const getStockQuantity = (
  stock?: RawStock,
): number => {
  if (!stock) {
    return 0;
  }

  return normalizeNumber(
    stock.qty ??
      stock.quantity ??
      stock.stock_quantity ??
      0,
  );
};

// ============================================================================
// COMPONENT
// ============================================================================

export default function StockOpnameItemPicker({
  mode,
  tenantId,
  unitUuid,
  items,
  warehouses,
  loadingWarehouses,
  selectedProduct,
  warehouseId,
  opnameDate,
  onWarehouseChange,
  onOpnameDateChange,
  onProductChange,
  onAdd,
}: StockOpnameItemPickerProps) {
  const [
    products,
    setProducts,
  ] = useState<RawProduct[]>([]);

  const [
    loadingProducts,
    setLoadingProducts,
  ] = useState(false);

  const [
    productError,
    setProductError,
  ] = useState<string | null>(null);

  const [
    touchedWarehouse,
    setTouchedWarehouse,
  ] = useState(false);

  // ==========================================================================
  // PRODUCT URL
  // ==========================================================================

  const productFetchUrl = useMemo(
    () =>
      mode === "TENANT"
        ? `/api/products?tenant_id=${encodeURIComponent(
            tenantId ?? "",
          )}`
        : `/api/products?unit_uuid=${encodeURIComponent(
            unitUuid ?? "",
          )}`,
    [
      mode,
      tenantId,
      unitUuid,
    ],
  );

  // ==========================================================================
  // FETCH PRODUCTS
  // ==========================================================================
  //
  // Polanya dibuat sama seperti StockInItemPicker:
  //
  // 1. User memilih warehouse
  // 2. Ambil seluruh product sesuai scope
  // 3. Filter product/variant berdasarkan stock di warehouse tersebut
  // 4. Flatten menjadi option untuk SearchableSelect
  //
  // ==========================================================================

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      if (!warehouseId) {
        setProducts([]);
        setProductError(null);
        onProductChange(null);
        return;
      }

      try {
        setLoadingProducts(true);
        setProductError(null);

        const response = await fetch(
          productFetchUrl,
          {
            credentials: "include",
            cache: "no-store",
          },
        );

        if (!response.ok) {
          throw new Error(
            "Gagal mengambil produk.",
          );
        }

        const result =
          await response.json();

        const data =
          Array.isArray(
            result?.items,
          )
            ? result.items
            : Array.isArray(
                result?.data,
              )
              ? result.data
              : Array.isArray(result)
                ? result
                : [];

        if (active) {
          setProducts(data);
        }
      } catch (error) {
        if (active) {
          setProducts([]);

          setProductError(
            error instanceof Error
              ? error.message
              : "Gagal memuat produk.",
          );
        }
      } finally {
        if (active) {
          setLoadingProducts(false);
        }
      }
    };

    void loadProducts();

    return () => {
      active = false;
    };
  }, [
    productFetchUrl,
    warehouseId,
    onProductChange,
  ]);

  // ==========================================================================
  // FLATTEN PRODUCTS
  // ==========================================================================

  const productOptions =
    useMemo<
      StockOpnameProductOption[]
    >(() => {
      const result: StockOpnameProductOption[] =
        [];

      products.forEach(
        (product) => {
          const variants =
            Array.isArray(
              product.variants,
            )
              ? product.variants
              : [];

          // ==================================================================
          // PRODUCT WITH VARIANT
          // ==================================================================

          if (variants.length > 0) {
            variants.forEach(
              (variant) => {
                if (!variant.id) {
                  return;
                }

                const variantStocks =
                  Array.isArray(
                    variant.stocks,
                  )
                    ? variant.stocks
                    : [];

                const warehouseStock =
                  variantStocks.find(
                    (stock) =>
                      String(
                        stock.warehouse_id,
                      ) ===
                      String(
                        warehouseId,
                      ),
                  );

                /*
                 * Stock Opname hanya menampilkan
                 * variant yang memiliki record stock
                 * pada warehouse yang dipilih.
                 */
                if (!warehouseStock) {
                  return;
                }

                // --------------------------------------------------------------
                // BASE UNIT
                // --------------------------------------------------------------

                const variantUnits =
                  Array.isArray(
                    variant.units,
                  )
                    ? variant.units
                    : [];

                const baseUnit =
                  variantUnits.find(
                    (unit) =>
                      unit.is_base ===
                      true,
                  ) ??
                  variantUnits.find(
                    (unit) =>
                      unit.unit_id ===
                      product.base_unit_id,
                  ) ??
                  variantUnits.find(
                    (unit) =>
                      Number(
                        unit.conversion,
                      ) === 1,
                  );

                /*
                 * Product tanpa satuan dasar
                 * tidak boleh menjadi item opname.
                 */
                if (!baseUnit) {
                  return;
                }

                const stockQuantity =
                  getStockQuantity(
                    warehouseStock,
                  );

                result.push({
                  id: `${product.id}:${variant.id}`,

                  product_id:
                    product.id,

                  name:
                    product.name,

                  barcode:
                    baseUnit.barcode ??
                    null,

                  product_barcode:
                    product.barcode ??
                    null,

                  variant_id:
                    variant.id,

                  variant_name:
                    variant.name ??
                    null,

                  variant_barcode:
                    variant.barcode ??
                    null,

                  base_unit_id:
                    baseUnit.unit_id ??
                    product.base_unit_id ??
                    null,

                  unit_id:
                    baseUnit.unit_id ??
                    null,

                  unit_name:
                    baseUnit.name ??
                    null,

                  unit_symbol:
                    baseUnit.symbol ??
                    null,

                  unit_barcode:
                    baseUnit.barcode ??
                    null,

                  stock_quantity:
                    stockQuantity,

                  cost_price:
                    normalizeNumber(
                      baseUnit.cost_price ??
                        variant.cost_price ??
                        product.cost_price ??
                        0,
                    ),

                  cost_per_unit:
                    normalizeNumber(
                      baseUnit.cost_price ??
                        variant.cost_price ??
                        product.cost_price ??
                        0,
                    ),
                });
              },
            );

            return;
          }

          // ==================================================================
          // PRODUCT WITHOUT VARIANT
          // ==================================================================

          const productUnits =
            Array.isArray(
              product.units,
            )
              ? product.units
              : [];

          const baseUnit =
            productUnits.find(
              (unit) =>
                unit.is_base === true,
            ) ??
            productUnits.find(
              (unit) =>
                Number(
                  unit.conversion,
                ) === 1,
            );

          if (!baseUnit) {
            return;
          }

          const productStocks =
            Array.isArray(
              product.stocks,
            )
              ? product.stocks
              : [];

          const warehouseStock =
            productStocks.find(
              (stock) =>
                String(
                  stock.warehouse_id,
                ) ===
                String(
                  warehouseId,
                ),
            );

          /*
           * Hanya product yang memiliki
           * stock record pada warehouse
           * yang dipilih.
           */
          if (!warehouseStock) {
            return;
          }

          const stockQuantity =
            getStockQuantity(
              warehouseStock,
            );

          const costPrice =
            normalizeNumber(
              baseUnit.cost_price ??
                product.cost_price ??
                0,
            );

          result.push({
            id: product.id,

            product_id:
              product.id,

            name:
              product.name,

            barcode:
              baseUnit.barcode ??
              product.barcode ??
              null,

            product_barcode:
              product.barcode ??
              null,

            variant_id: null,

            variant_name: null,

            variant_barcode: null,

            base_unit_id:
              baseUnit.unit_id ??
              product.base_unit_id ??
              null,

            unit_id:
              baseUnit.unit_id ??
              product.base_unit_id ??
              null,

            unit_name:
              baseUnit.name ??
              null,

            unit_symbol:
              baseUnit.symbol ??
              null,

            unit_barcode:
              baseUnit.barcode ??
              product.barcode ??
              null,

            stock_quantity:
              stockQuantity,

            cost_price:
              costPrice,

            cost_per_unit:
              costPrice,
          });
        },
      );

      return result;
    }, [
      products,
      warehouseId,
    ]);

  // ==========================================================================
  // AVAILABLE PRODUCTS
  // ==========================================================================

  const availableProducts =
    useMemo(() => {
      const selectedKeys =
        new Set(
          items.map(
            (item) =>
              `${item.product_id}:${
                item.variant_id ??
                "BASE"
              }`,
          ),
        );

      return productOptions.filter(
        (product) => {
          const productId =
            product.product_id ??
            product.id.split(":")[0];

          const key =
            `${productId}:${
              product.variant_id ??
              "BASE"
            }`;

          return !selectedKeys.has(
            key,
          );
        },
      );
    }, [
      productOptions,
      items,
    ]);

  // ==========================================================================
  // SEARCHABLE SELECT OPTIONS
  // ==========================================================================

  const searchableProductOptions =
    useMemo(
      () =>
        availableProducts,
      [availableProducts],
    );

  // ==========================================================================
  // PRODUCT CHANGE
  // ==========================================================================

  const handleProductChange = (
    value: string | number,
    item?: any,
  ) => {
    /*
     * SearchableSelect dapat memberikan
     * selected item langsung.
     *
     * Jika tersedia, gunakan object tersebut.
     * Jika tidak, cari berdasarkan ID.
     */

    if (item) {
      onProductChange(
        item as StockOpnameProductOption,
      );
      return;
    }

    const product =
      availableProducts.find(
        (product) =>
          product.id ===
          String(value),
      ) ?? null;

    onProductChange(product);
  };

  // ==========================================================================
  // WAREHOUSE CHANGE
  // ==========================================================================

  const handleWarehouseChange = (
    value: string,
  ) => {
    const nextWarehouseId =
      String(value);

    setTouchedWarehouse(true);

    /*
     * Ketika warehouse berubah,
     * product sebelumnya tidak boleh
     * tetap terpilih karena stock sistem
     * berasal dari warehouse berbeda.
     */
    onProductChange(null);

    onWarehouseChange(
      nextWarehouseId,
    );
  };

  // ==========================================================================
  // ADD
  // ==========================================================================

  const canAdd =
    !!warehouseId &&
    !!selectedProduct;

  // ==========================================================================
  // RENDER
  // ==========================================================================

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
          {/* ================================================================
              GUDANG & PRODUK
          ================================================================= */}

          <div className="grid gap-4 md:grid-cols-3">
            {/* ============================================================
                GUDANG
            ============================================================= */}
						<DatePicker
							label="Tanggal Opname"
							value={opnameDate}
							onChange={(value) => onOpnameDateChange(value ?? "")}
							placeholder="Pilih tanggal..."
						/>

            <SearchableSelect
              label="Gudang"
              value={warehouseId}
              onChange={(value) =>
                handleWarehouseChange(
                  String(value),
                )
              }
              options={warehouses.map(
                (warehouse) => ({
                  label:
                    warehouse.name,
                  value:
                    warehouse.id,
                }),
              )}
              placeholder={
                loadingWarehouses
                  ? "Memuat gudang..."
                  : "Pilih Gudang"
              }
              disabled={
                loadingWarehouses
              }
            />

            {/* ============================================================
                PRODUK
            ============================================================= */}

            <SearchableSelect
              label="Produk"
              value={
                selectedProduct?.id ??
                ""
              }
              options={
                searchableProductOptions as any[]
              }
              valueKey="id"
              labelKey="name"
              searchKeys={[
                "barcode",
                "product_barcode",
                "variant_barcode",
                "unit_barcode",
                "variant_name",
              ]}
              searchPlaceholder="Cari nama atau barcode..."
              emptyMessage={
                loadingProducts
                  ? "Memuat produk..."
                  : productError
                    ? "Gagal memuat produk"
                    : availableProducts.length ===
                        0
                      ? "Tidak ada produk di gudang ini"
                      : "Produk tidak ditemukan"
              }
              placeholder={
                warehouseId
                  ? loadingProducts
                    ? "Memuat produk..."
                    : "Pilih produk"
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

          {/* ================================================================
              DETAIL PRODUK
          ================================================================= */}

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
                <div className="flex items-center gap-2">
                  <Package
                    size={16}
                    className="text-[var(--brand-primary)]"
                  />

                  <p className="text-sm font-semibold text-[var(--fg)]">
                    Detail Produk
                  </p>
                </div>

                <p className="mt-0.5 text-xs text-[var(--text-soft)]">
                  Informasi produk dan
                  stock sistem pada
                  gudang yang dipilih.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* ========================================================
                    PRODUK
                ========================================================= */}

                <div>
                  <div className="flex items-center gap-1.5">
                    <Package
                      size={13}
                      className="text-[var(--text-soft)]"
                    />

                    <p className="text-[11px] font-medium text-[var(--text-soft)]">
                      Produk
                    </p>
                  </div>

                  <p className="mt-1 text-sm font-semibold text-[var(--fg)]">
                    {selectedProduct.name ||
                      "-"}
                  </p>
                </div>

                {/* ========================================================
                    BARCODE
                ========================================================= */}

                <div>
                  <p className="text-[11px] font-medium text-[var(--text-soft)]">
                    Barcode Satuan Dasar
                  </p>

                  <p className="mt-1 text-sm text-[var(--fg)]">
                    {selectedProduct.unit_barcode ||
                      selectedProduct.barcode ||
                      selectedProduct.product_barcode ||
                      "-"}
                  </p>
                </div>

                {/* ========================================================
                    VARIANT
                ========================================================= */}

                <div>
                  <div className="flex items-center gap-1.5">
                    <Layers3
                      size={13}
                      className="text-[var(--text-soft)]"
                    />

                    <p className="text-[11px] font-medium text-[var(--text-soft)]">
                      Variant
                    </p>
                  </div>

                  <p className="mt-1 text-sm text-[var(--fg)]">
                    {selectedProduct.variant_name ||
                      "-"}
                  </p>
                </div>

                {/* ========================================================
                    SATUAN DASAR
                ========================================================= */}

                <div>
                  <div className="flex items-center gap-1.5">
                    <Ruler
                      size={13}
                      className="text-[var(--text-soft)]"
                    />

                    <p className="text-[11px] font-medium text-[var(--text-soft)]">
                      Satuan Dasar
                    </p>
                  </div>

                  <p className="mt-1 text-sm text-[var(--fg)]">
                    {selectedProduct.unit_name ||
                      selectedProduct.unit_symbol ||
                      "-"}
                  </p>
                </div>
              </div>

              {/* ============================================================
                  STOCK SISTEM
              ============================================================= */}

              <div
                className="
                  mt-4
                  rounded-xl
                  border
                  border-[var(--brand-primary)]/20
                  bg-[var(--brand-primary)]/10
                  px-4
                  py-3
                "
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Boxes
                      size={16}
                      className="text-[var(--brand-primary)]"
                    />

                    <div>
                      <p className="text-xs font-medium text-[var(--text-soft)]">
                        Stock Sistem
                      </p>

                      <p className="text-[11px] text-[var(--text-soft)]">
                        Stok tercatat pada
                        gudang yang dipilih
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-bold text-[var(--brand-primary)]">
                      {normalizeNumber(
                        selectedProduct.stock_quantity,
                      ).toLocaleString(
                        "id-ID",
                        {
                          maximumFractionDigits: 3,
                        },
                      )}
                    </p>

                    <p className="text-[11px] text-[var(--text-soft)]">
                      {selectedProduct.unit_symbol ||
                        selectedProduct.unit_name ||
                        "unit"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              VALIDATION
          ================================================================= */}

          {!warehouseId &&
            touchedWarehouse && (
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
                  dark:border-amber-900/50
                  dark:bg-amber-950/20
                  dark:text-amber-300
                "
              >
                Pilih gudang terlebih
                dahulu sebelum memilih
                produk.
              </div>
            )}

          {warehouseId &&
            !loadingProducts &&
            !productError &&
            availableProducts.length ===
              0 && (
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
                  dark:border-amber-900/50
                  dark:bg-amber-950/20
                  dark:text-amber-300
                "
              >
                Tidak ada produk yang
                tersedia pada gudang
                yang dipilih, atau semua
                produk di gudang tersebut
                sudah ditambahkan ke
                opname.
              </div>
            )}

          {productError && (
            <div
              className="
                rounded-lg
                border
                border-red-200
                bg-red-50
                px-4
                py-3
                text-xs
                text-red-700
                dark:border-red-900/50
                dark:bg-red-950/20
                dark:text-red-300
              "
            >
              {productError}
            </div>
          )}

          {/* ================================================================
              ACTION
          ================================================================= */}

          <div className="flex justify-end">
            <ActionButton
              variant="primary"
              icon={
                <Plus size={17} />
              }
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

