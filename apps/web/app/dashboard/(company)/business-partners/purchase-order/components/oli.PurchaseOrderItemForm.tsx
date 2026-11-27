//================================================================================
// apps\web\app\dashboard\(company)\business-partners\purchase-order\components\PurchaseOrderItemForm.tsx
//================================================================================

"use client";

import {
  Plus,
  Trash2,
  Package,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

/* =====================================================
   TYPES
===================================================== */

export type PurchaseOrderProductVariant = {
  id?: string;
  name?: string;
  price?: number | null;
  stock?: number | null;
  is_active?: boolean;
  units?: {
    unit_id?: string;
    name?: string;
    price?: number | null;
    is_base?: boolean;
  }[];
};

export type PurchaseOrderProduct = {
  id: string;
  name: string;
  price?: number | null;
  cost_price?: number | null;
  stock?: number | null;
  min_stock?: number | null;
  unit?: string;
  price_mode: "SINGLE" | "VARIANT";
  is_active?: boolean;
  variants?: PurchaseOrderProductVariant[];
};

export type PurchaseOrderItemValue = {
  product_id: string;
  product_name?: string;
  description: string;
  quantity: number;
  unit?: string;
  unit_price: number;
  discount: number;
  tax: number;
  subtotal: number;
  notes?: string;
};

interface PurchaseOrderItemFormProps {
  item: PurchaseOrderItemValue;
  products: PurchaseOrderProduct[];
  index: number;
  disabled?: boolean;

  onChange: (
    index: number,
    item: PurchaseOrderItemValue,
  ) => void;

  onRemove: (
    index: number,
  ) => void;

  onAddProduct?: () => void;
}

/* =====================================================
   HELPERS
===================================================== */

function toNumber(
  value: string | number | null | undefined,
) {
  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : 0;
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
      gross - discount,
      0,
    );

  return Math.max(
    afterDiscount + tax,
    0,
  );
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

/* =====================================================
   COMPONENT
===================================================== */

export default function PurchaseOrderItemForm({
  item,
  products,
  index,
  disabled = false,
  onChange,
  onRemove,
  onAddProduct,
}: PurchaseOrderItemFormProps) {
  const selectedProduct =
    products.find(
      (product) =>
        product.id ===
        item.product_id,
    );

  const productOptions =
    products
      .filter(
        (product) =>
          product.is_active !== false,
      )
      .map((product) => ({
        value: product.id,
        label: product.name,
      }));

  const variantOptions =
    selectedProduct?.variants
      ?.filter(
        (variant) =>
          variant.is_active !== false,
      )
      .map((variant) => ({
        value:
          variant.id || "",
        label:
          variant.name ||
          "Varian",
      })) || [];

  const updateItem = (
    changes: Partial<PurchaseOrderItemValue>,
  ) => {
    const nextItem = {
      ...item,
      ...changes,
    };

    const subtotal =
      calculateSubtotal(
        toNumber(nextItem.quantity),
        toNumber(
          nextItem.unit_price,
        ),
        toNumber(
          nextItem.discount,
        ),
        toNumber(
          nextItem.tax,
        ),
      );

    onChange(index, {
      ...nextItem,
      subtotal,
    });
  };

  const handleProductChange = (
    productId: string,
  ) => {
    const product =
      products.find(
        (item) =>
          item.id ===
          productId,
      );

    if (!product) {
      return;
    }

    const defaultPrice =
      toNumber(
        product.cost_price ??
          product.price,
      );

    updateItem({
      product_id:
        product.id,
      product_name:
        product.name,
      description:
        product.name,
      unit:
        product.unit ||
        "",
      unit_price:
        defaultPrice,
    });
  };

  const handleQuantityChange = (
    value: string,
  ) => {
    updateItem({
      quantity:
        Math.max(
          toNumber(value),
          0.0001,
        ),
    });
  };

  const handlePriceChange = (
    value: string,
  ) => {
    updateItem({
      unit_price:
        Math.max(
          toNumber(value),
          0,
        ),
    });
  };

  const handleDiscountChange = (
    value: string,
  ) => {
    updateItem({
      discount:
        Math.max(
          toNumber(value),
          0,
        ),
    });
  };

  const handleTaxChange = (
    value: string,
  ) => {
    updateItem({
      tax:
        Math.max(
          toNumber(value),
          0,
        ),
    });
  };

  return (
    <div
      className="
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface)]
        p-4
        shadow-sm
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
              rounded-xl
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
              Item {index + 1}
            </p>

            <p
              className="
                mt-0.5
                truncate
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Produk yang dipesan
            </p>
          </div>
        </div>

        <ActionButton
          variant="outline"
          disabled={disabled}
          onClick={() =>
            onRemove(index)
          }
          className="
            shrink-0
            !px-3
            !py-2
            text-[var(--danger)]
          "
          title="Hapus item"
        >
          <Trash2 size={15} />
        </ActionButton>
      </div>

      {/* =================================================
          PRODUCT
      ================================================= */}

      <div className="space-y-4">
        <div>
					<SearchableSelect
						label="Product"
						value={item.product_id}
						options={productOptions}
						onChange={(value) => {
							handleProductChange(
								Array.isArray(value)
									? value[0] ?? ""
									: value,
							);
						}}
						disabled={disabled}
						placeholder={
							products.length > 0
								? "Pilih product"
								: "Belum ada product"
						}
					/>

          {products.length ===
            0 &&
            onAddProduct && (
              <div className="mt-2">
                <ActionButton
                  variant="outline"
                  disabled={disabled}
                  onClick={
                    onAddProduct
                  }
                  className="
                    w-full
                    justify-center
                  "
                >
                  <Plus
                    size={15}
                  />

                  Tambah Product Baru
                </ActionButton>
              </div>
            )}
        </div>

        {/* =================================================
            PRODUCT INFO
        ================================================= */}

        {selectedProduct && (
          <div
            className="
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-3
              py-2.5
            "
          >
            <div
              className="
                flex
                flex-wrap
                items-center
                gap-x-4
                gap-y-1
              "
            >
              <span
                className="
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Tipe:
                {" "}
                <strong
                  className="text-[var(--fg)]"
                >
                  {selectedProduct.price_mode ===
                  "VARIANT"
                    ? "Variant"
                    : "Single"}
                </strong>
              </span>

              {selectedProduct.stock !=
                null && (
                <span
                  className="
                    text-[10px]
                    text-[var(--text-soft)]
                  "
                >
                  Stok:
                  {" "}
                  <strong
                    className="text-[var(--fg)]"
                  >
                    {
                      selectedProduct.stock
                    }
                  </strong>
                </span>
              )}

              {selectedProduct.unit && (
                <span
                  className="
                    text-[10px]
                    text-[var(--text-soft)]
                  "
                >
                  Satuan:
                  {" "}
                  <strong
                    className="text-[var(--fg)]"
                  >
                    {
                      selectedProduct.unit
                    }
                  </strong>
                </span>
              )}
            </div>
          </div>
        )}

        {/* =================================================
            DESCRIPTION
        ================================================= */}

				<TextInput
					label="Deskripsi"
					value={item.description}
					onChange={(value) =>
						updateItem({
							description: value,
						})
					}
					disabled={disabled}
					placeholder="Deskripsi item"
				/>

        {/* =================================================
            QUANTITY + UNIT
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
					label="Qty"
					type="number"
					min="0.0001"
					step="0.0001"
					value={item.quantity}
					onChange={(value) =>
						handleQuantityChange(value)
					}
					disabled={disabled}
				/>

				<TextInput
					label="Satuan"
					value={item.unit || ""}
					onChange={(value) =>
						updateItem({
							unit: value,
						})
					}
					disabled={disabled}
					placeholder="pcs, kg, box, dll."
				/>
        </div>

        {/* =================================================
            PRICE
        ================================================= */}

				<TextInput
					label="Harga Satuan"
					type="number"
					min="0"
					step="0.01"
					value={item.unit_price}
					onChange={(value) =>
						handlePriceChange(value)
					}
					disabled={disabled}
				/>

        {/* =================================================
            DISCOUNT + TAX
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
						label="Diskon"
						type="number"
						min="0"
						step="0.01"
						value={item.discount}
						onChange={(value) =>
							handleDiscountChange(value)
						}
						disabled={disabled}
					/>

					<TextInput
						label="Pajak"
						type="number"
						min="0"
						step="0.01"
						value={item.tax}
						onChange={(value) =>
							handleTaxChange(value)
						}
						disabled={disabled}
					/>
        </div>

        {/* =================================================
            NOTES
        ================================================= */}

				<TextInput
					label="Catatan Item"
					value={item.notes || ""}
					onChange={(value) =>
						updateItem({
							notes: value,
						})
					}
					disabled={disabled}
					placeholder="Catatan untuk item ini"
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
            border-[var(--brand-primary-soft)]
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
                tracking-[0.12em]
                text-[var(--text-soft)]
              "
            >
              Subtotal
            </p>

            <p
              className="
                mt-1
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Qty × harga - diskon + pajak
            </p>
          </div>

          <p
            className="
              shrink-0
              text-sm
              font-bold
              text-[var(--primary)]
            "
          >
            {formatCurrency(
              item.subtotal,
            )}
          </p>
        </div>
      </div>
    </div>
  );
}