//================================================================================
// apps\web\app\dashboard\(company)\business-partners\purchase-order\components\PurchaseOrderItemForm.tsx
//================================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Package,
  Search,
  Trash2,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

/* =====================================================
   CONFIG
===================================================== */

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api"
).replace(/\/$/, "");

/* =====================================================
   TYPES
===================================================== */

export interface PurchaseOrderProduct {
  id: string;
  name: string;
  sku?: string | null;
  price?: number | null;
  cost_price?: number | null;
  final_price?: number | null;
  stock?: number | null;
  is_active?: boolean;
  unit_uuid?: string | null;
  base_unit_id?: string | null;
}

export interface PurchaseOrderItem {
  product_id: string;
  product_name?: string;
  description: string;
  quantity: number;
  unit?: string;
  unit_price: number;
  discount?: number;
  tax?: number;
  subtotal?: number;
  notes?: string;
}

interface PurchaseOrderItemFormProps {
  unitUuid: string;

  value?: PurchaseOrderItem | null;

  onChange: (
    value: PurchaseOrderItem,
  ) => void;

  onRemove?: () => void;

  canRemove?: boolean;

  disabled?: boolean;

  index?: number;
}

/* =====================================================
   HELPERS
===================================================== */

function toNumber(
  value:
    | string
    | number
    | null
    | undefined,
) {
  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : 0;
}

function formatCurrency(
  value: number,
) {
  return new Intl.NumberFormat(
    "id-ID",
    {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    },
  ).format(value || 0);
}

function calculateSubtotal(
  quantity: number,
  unitPrice: number,
  discount: number,
  tax: number,
) {
  const gross =
    quantity * unitPrice;

  const afterDiscount =
    Math.max(
      0,
      gross - discount,
    );

  return Math.max(
    0,
    afterDiscount + tax,
  );
}

/* =====================================================
   COMPONENT
===================================================== */

export default function PurchaseOrderItemForm({
  unitUuid,
  value,
  onChange,
  onRemove,
  canRemove = true,
  disabled = false,
  index,
}: PurchaseOrderItemFormProps) {
  /* ===================================================
     STATE
  =================================================== */

  const [products, setProducts] =
    useState<
      PurchaseOrderProduct[]
    >([]);

  const [
    loadingProducts,
    setLoadingProducts,
  ] = useState(false);

  const [search, setSearch] =
    useState("");

  const [error, setError] =
    useState<string | null>(null);

  /* ===================================================
     LOAD PRODUCTS
  =================================================== */

  useEffect(() => {
    if (!unitUuid) {
      setProducts([]);
      setLoadingProducts(false);
      setError(null);
      return;
    }

    let cancelled = false;

    const loadProducts =
      async () => {
        setLoadingProducts(true);
        setError(null);

        try {
          const params =
            new URLSearchParams();

          params.set(
            "unit_uuid",
            unitUuid,
          );

          const res =
            await fetch(
              `${API_BASE}/products?${params.toString()}`,
              {
                credentials:
                  "include",
              },
            );

          if (!res.ok) {
            throw new Error(
              "Gagal memuat product.",
            );
          }

          const result =
            await res.json();

          const rawProducts =
            Array.isArray(
              result?.data,
            )
              ? result.data
              : Array.isArray(
                  result,
                )
                ? result
                : [];

          const normalized =
            rawProducts
              .filter(
                (
                  product: any,
                ) =>
                  product &&
                  product.id,
              )
              .filter(
                (
                  product: any,
                ) =>
                  product.is_active !==
                  false,
              )
              .map(
                (
                  product: any,
                ): PurchaseOrderProduct => ({
                  id:
                    String(
                      product.id,
                    ),

                  name:
                    product.name ||
                    "",

                  sku:
                    product.sku ??
                    null,

                  price:
                    product.price ??
                    null,

                  cost_price:
                    product.cost_price ??
                    null,

                  final_price:
                    product.final_price ??
                    null,

                  stock:
                    product.stock ??
                    null,

                  is_active:
                    product.is_active !==
                    false,

                  unit_uuid:
                    product.unit_uuid ??
                    null,

                  base_unit_id:
                    product.base_unit_id ??
                    null,
                }),
              );

          if (!cancelled) {
            setProducts(
              normalized,
            );
          }
        } catch (err: any) {
          if (!cancelled) {
            setProducts([]);

            setError(
              err?.message ||
                "Gagal memuat product.",
            );
          }
        } finally {
          if (!cancelled) {
            setLoadingProducts(
              false,
            );
          }
        }
      };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [unitUuid]);

  /* ===================================================
     CURRENT VALUE
  =================================================== */

  const current: PurchaseOrderItem =
    value ?? {
      product_id: "",
      product_name: "",
      description: "",
      quantity: 1,
      unit: "",
      unit_price: 0,
      discount: 0,
      tax: 0,
      subtotal: 0,
      notes: "",
    };

  /* ===================================================
     FILTER PRODUCTS
  =================================================== */

  const filteredProducts =
    useMemo(() => {
      const keyword =
        search
          .trim()
          .toLowerCase();

      if (!keyword) {
        return products;
      }

      return products.filter(
        (product) => {
          const name =
            product.name
              ?.toLowerCase() ||
            "";

          const sku =
            product.sku
              ?.toLowerCase() ||
            "";

          return (
            name.includes(
              keyword,
            ) ||
            sku.includes(
              keyword,
            )
          );
        },
      );
    }, [
      products,
      search,
    ]);

  /* ===================================================
     PRODUCT OPTIONS
  =================================================== */

  const productOptions =
    filteredProducts.map(
      (product) => ({
        value: product.id,
        label: product.sku
          ? `${product.name} (${product.sku})`
          : product.name,
      }),
    );

  /* ===================================================
     UPDATE
  =================================================== */

  const update = (
    patch: Partial<PurchaseOrderItem>,
  ) => {
    onChange({
      ...current,
      ...patch,
    });
  };

  /* ===================================================
     PRODUCT SELECT
  =================================================== */

  const handleProductChange = (
    value:
      | string
      | string[],
  ) => {
    const productId =
      Array.isArray(value)
        ? value[0] ?? ""
        : value;

    const product =
      products.find(
        (item) =>
          item.id ===
          productId,
      );

    if (!product) {
      update({
        product_id:
          productId,
      });

      return;
    }

    const price =
      toNumber(
        product.cost_price ??
          product.final_price ??
          product.price,
      );

    const subtotal =
      calculateSubtotal(
        toNumber(
          current.quantity,
        ),
        price,
        toNumber(
          current.discount,
        ),
        toNumber(
          current.tax,
        ),
      );

    update({
      product_id: product.id,

      product_name: product.name,

      description:
        current.description ||
        product.name,

      unit_price: price,

      subtotal,
    });
  };

  /* ===================================================
     FIELD CHANGE
  =================================================== */

  const handleQuantityChange = (
    raw: string,
  ) => {
    const quantity =
      Math.max(
        0.0001,
        toNumber(raw),
      );

    const subtotal =
      calculateSubtotal(
        quantity,
        toNumber(
          current.unit_price,
        ),
        toNumber(
          current.discount,
        ),
        toNumber(
          current.tax,
        ),
      );

    update({
      quantity,
      subtotal,
    });
  };

  const handlePriceChange = (
    raw: string,
  ) => {
    const unitPrice =
      Math.max(
        0,
        toNumber(raw),
      );

    const subtotal =
      calculateSubtotal(
        toNumber(
          current.quantity,
        ),
        unitPrice,
        toNumber(
          current.discount,
        ),
        toNumber(
          current.tax,
        ),
      );

    update({
      unit_price:
        unitPrice,
      subtotal,
    });
  };

  const handleDiscountChange = (
    raw: string,
  ) => {
    const discount =
      Math.max(
        0,
        toNumber(raw),
      );

    const subtotal =
      calculateSubtotal(
        toNumber(
          current.quantity,
        ),
        toNumber(
          current.unit_price,
        ),
        discount,
        toNumber(
          current.tax,
        ),
      );

    update({
      discount,
      subtotal,
    });
  };

  const handleTaxChange = (
    raw: string,
  ) => {
    const tax =
      Math.max(
        0,
        toNumber(raw),
      );

    const subtotal =
      calculateSubtotal(
        toNumber(
          current.quantity,
        ),
        toNumber(
          current.unit_price,
        ),
        toNumber(
          current.discount,
        ),
        tax,
      );

    update({
      tax,
      subtotal,
    });
  };

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className="
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-4
        sm:p-5
      "
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          mb-4
          flex
          items-center
          justify-between
          gap-3
        "
      >
        <div
          className="
            flex
            min-w-0
            items-center
            gap-3
          "
        >
          <div
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-lg
              bg-[var(--brand-primary-soft)]
              text-[var(--primary)]
            "
          >
            <Package size={17} />
          </div>

          <div className="min-w-0">
            <p
              className="
                text-xs
                font-semibold
                text-[var(--fg)]
              "
            >
              Product{" "}
              {typeof index ===
              "number"
                ? index + 1
                : ""}
            </p>

            <p
              className="
                mt-0.5
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Pilih product dari
              unit usaha.
            </p>
          </div>
        </div>

        {canRemove &&
          onRemove && (
            <ActionButton
              variant="outline"
              disabled={disabled}
              onClick={onRemove}
              className="
                h-9
                w-9
                shrink-0
                justify-center
                px-0
                text-[var(--danger)]
              "
              title="Hapus item"
            >
              <Trash2
                size={15}
              />
            </ActionButton>
          )}
      </div>

      {/* =================================================
          PRODUCT
      ================================================= */}

      <div className="space-y-3">
        <div>
          <label
            className="
              mb-1.5
              block
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.1em]
              text-[var(--text-soft)]
            "
          >
            Product
          </label>

          {loadingProducts ? (
            <div
              className="
                flex
                h-10
                items-center
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-3
                text-xs
                text-[var(--text-soft)]
              "
            >
              Memuat product...
            </div>
          ) : (
            <SearchableSelect
              value={
                current.product_id
              }
              onChange={(
                value,
              ) =>
                handleProductChange(
                  value,
                )
              }
              options={
                productOptions
              }
              placeholder="Pilih product"
              disabled={
                disabled ||
                !unitUuid
              }
            />
          )}
        </div>

        {/* =================================================
            SEARCH PRODUCT
        ================================================= */}

        <div className="relative">
          <Search
            size={14}
            className="
              pointer-events-none
              absolute
              left-3
              top-1/2
              -translate-y-1/2
              text-[var(--text-soft)]
            "
          />

          <input
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value,
              )
            }
            disabled={
              disabled ||
              !unitUuid
            }
            placeholder="Cari nama atau SKU product..."
            className="
              h-9
              w-full
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              pl-9
              pr-3
              text-xs
              text-[var(--fg)]
              outline-none
              transition
              placeholder:text-[var(--text-soft)]
              focus:border-[var(--primary)]/40
              focus:ring-2
              focus:ring-[var(--primary)]/10
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          />
        </div>

        {error && (
          <p
            className="
              text-[10px]
              text-[var(--danger)]
            "
          >
            {error}
          </p>
        )}

        {!loadingProducts &&
          !error &&
          unitUuid &&
          products.length === 0 && (
            <div
              className="
                rounded-xl
                border
                border-dashed
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-4
                py-4
                text-center
              "
            >
              <p
                className="
                  text-xs
                  font-medium
                  text-[var(--fg)]
                "
              >
                Belum ada product
                untuk unit ini.
              </p>

              <p
                className="
                  mt-1
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Product baru dapat
                ditambahkan dari
                menu product.
              </p>
            </div>
          )}

        {/* =================================================
            DESCRIPTION
        ================================================= */}

        <TextInput
          label="Deskripsi"
          value={
            current.description
          }
          onChange={(value) =>
            update({
              description: value,
            })
          }
          disabled={disabled}
          placeholder="Deskripsi product / kebutuhan"
        />

        {/* =================================================
            QTY / UNIT
        ================================================= */}

        <div
          className="
            grid
            grid-cols-1
            gap-3
            sm:grid-cols-2
          "
        >
          <TextInput
            label="Quantity"
            type="number"
            min="0.0001"
            step="0.0001"
            value={
              current.quantity
            }
            onChange={(value) =>
              handleQuantityChange(
                value,
              )
            }
            disabled={disabled}
          />

          <TextInput
            label="Satuan"
            value={
              current.unit || ""
            }
            onChange={(value) =>
              update({
                unit: value,
              })
            }
            disabled={disabled}
            placeholder="pcs / kg / unit"
          />
        </div>

        {/* =================================================
            PRICE
        ================================================= */}

        <div
          className="
            grid
            grid-cols-1
            gap-3
            sm:grid-cols-2
          "
        >
          <TextInput
            label="Harga Satuan"
            type="number"
            min="0"
            step="1"
            value={
              current.unit_price
            }
            onChange={(value) =>
              handlePriceChange(
                value,
              )
            }
            disabled={disabled}
          />

          <TextInput
            label="Diskon"
            type="number"
            min="0"
            step="1"
            value={
              current.discount ?? 0
            }
            onChange={(value) =>
              handleDiscountChange(
                value,
              )
            }
            disabled={disabled}
          />
        </div>

        {/* =================================================
            TAX
        ================================================= */}

        <TextInput
          label="Pajak"
          type="number"
          min="0"
          step="1"
          value={
            current.tax ?? 0
          }
          onChange={(value) =>
            handleTaxChange(
              value,
            )
          }
          disabled={disabled}
        />

        {/* =================================================
            NOTES
        ================================================= */}

        <TextInput
          label="Catatan Item"
          value={
            current.notes || ""
          }
          onChange={(value) =>
            update({
              notes: value,
            })
          }
          disabled={disabled}
          placeholder="Catatan khusus item..."
        />

        {/* =================================================
            SUBTOTAL
        ================================================= */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-4
            rounded-xl
            border
            border-[var(--primary)]/15
            bg-[var(--brand-primary-soft)]
            px-4
            py-3
          "
        >
          <div>
            <p
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.1em]
                text-[var(--text-soft)]
              "
            >
              Subtotal Item
            </p>

            <p
              className="
                mt-1
                text-sm
                font-bold
                text-[var(--fg)]
              "
            >
              {formatCurrency(
                toNumber(
                  current.subtotal,
                ),
              )}
            </p>
          </div>

          <div
            className="
              text-right
              text-[10px]
              text-[var(--text-soft)]
            "
          >
            {toNumber(
              current.quantity,
            )}{" "}
            ×{" "}
            {formatCurrency(
              toNumber(
                current.unit_price,
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}