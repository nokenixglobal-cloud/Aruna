//================================================================================
// apps\web\app\dashboard\(company)\business-partners\purchase-order\components\PurchaseOrderFormDrawer.tsx
//================================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Plus,
  ShoppingCart,
  Save,
  Send,
} from "lucide-react";

import Drawer from "@/components/Drawer";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

import PurchaseOrderItemForm, {
  type PurchaseOrderItemValue,
  type PurchaseOrderProduct,
} from "./oli.PurchaseOrderItemForm";

/* =====================================================
   TYPES
===================================================== */

export type PurchaseOrderStatus =
  | "draft"
  | "submitted"
  | "approved"
  | "rejected"
  | "completed"
  | "cancelled";

export type PurchaseOrderUnit = {
  unit_uuid: string;
  unit_name?: string;
  name?: string;
  is_active?: boolean;
};

export type PurchaseOrderSupplier = {
  supplier_uuid: string;
  name: string;
  legal_name?: string | null;
  is_active?: boolean;
};

export type PurchaseOrderFormValues = {
  unit_uuid: string;
  supplier_uuid: string;
  po_number?: string;
  po_date?: string;
  expected_delivery_date?: string;
  status: PurchaseOrderStatus;
  discount: number;
  tax: number;
  shipping_cost: number;
  notes?: string;
  items: PurchaseOrderItemValue[];
};

export type PurchaseOrder = {
  purchase_order_uuid: string;

  company_id: string;

  unit_uuid: string;

  supplier_uuid: string;

  po_number: string;

  po_date: string;

  expected_delivery_date?: string | null;

  status: PurchaseOrderStatus;

  subtotal: number | string;

  discount: number | string;

  tax: number | string;

  shipping_cost: number | string;

  grand_total: number | string;

  notes?: string | null;

  created_by?: string | null;

  approved_by?: string | null;

  approved_at?: string | null;

  created_at?: string;

  updated_at?: string;

  items?: PurchaseOrderItemValue[];
};

/* =====================================================
   PROPS
===================================================== */

interface PurchaseOrderFormDrawerProps {
  open: boolean;

  onClose: () => void;

  initialValue?: PurchaseOrder | null;

  units: PurchaseOrderUnit[];

  suppliers: PurchaseOrderSupplier[];

  submitting?: boolean;

  onSubmit: (
    values: PurchaseOrderFormValues,
  ) => void | Promise<void>;

  onAddProduct?: (
    unitUuid: string,
  ) => void;
}

/* =====================================================
   CONFIG
===================================================== */

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api"
).replace(/\/$/, "");

/* =====================================================
   HELPERS
===================================================== */

function numberValue(
  value:
    | number
    | string
    | null
    | undefined,
): number {
  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : 0;
}

function formatCurrency(
  value: number,
): string {
  return new Intl.NumberFormat(
    "id-ID",
    {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    },
  ).format(value || 0);
}

function today(): string {
  return new Date()
    .toISOString()
    .slice(0, 10);
}

function createEmptyItem(): PurchaseOrderItemValue {
  return {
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
}

/* =====================================================
   COMPONENT
===================================================== */

export default function PurchaseOrderFormDrawer({
  open,
  onClose,
  initialValue,
  units,
  suppliers,
  submitting = false,
  onSubmit,
  onAddProduct,
}: PurchaseOrderFormDrawerProps) {
  const isEdit =
    Boolean(initialValue);

  /* ===================================================
     BASIC FORM
  =================================================== */

  const [unitUuid, setUnitUuid] =
    useState("");

  const [supplierUuid, setSupplierUuid] =
    useState("");

  const [poNumber, setPoNumber] =
    useState("");

  const [poDate, setPoDate] =
    useState(today());

  const [
    expectedDeliveryDate,
    setExpectedDeliveryDate,
  ] = useState("");

  const [notes, setNotes] =
    useState("");

  const [discount, setDiscount] =
    useState(0);

  const [tax, setTax] =
    useState(0);

  const [
    shippingCost,
    setShippingCost,
  ] = useState(0);

  const [status, setStatus] =
    useState<PurchaseOrderStatus>(
      "draft",
    );

  const [items, setItems] =
    useState<PurchaseOrderItemValue[]>(
      [createEmptyItem()],
    );

  /* ===================================================
     PRODUCTS
  =================================================== */

  const [products, setProducts] =
    useState<PurchaseOrderProduct[]>(
      [],
    );

  const [
    loadingProducts,
    setLoadingProducts,
  ] = useState(false);

  const [
    productError,
    setProductError,
  ] = useState<string | null>(
    null,
  );

  /* ===================================================
     RESET / LOAD INITIAL
  =================================================== */

  useEffect(() => {
    if (!open) {
      return;
    }

    if (initialValue) {
      setUnitUuid(
        initialValue.unit_uuid ||
          "",
      );

      setSupplierUuid(
        initialValue.supplier_uuid ||
          "",
      );

      setPoNumber(
        initialValue.po_number ||
          "",
      );

      setPoDate(
        initialValue.po_date ||
          today(),
      );

      setExpectedDeliveryDate(
        initialValue.expected_delivery_date ||
          "",
      );

      setNotes(
        initialValue.notes ||
          "",
      );

      setDiscount(
        numberValue(
          initialValue.discount,
        ),
      );

      setTax(
        numberValue(
          initialValue.tax,
        ),
      );

      setShippingCost(
        numberValue(
          initialValue.shipping_cost,
        ),
      );

      setStatus(
        initialValue.status ||
          "draft",
      );

      const initialItems =
        Array.isArray(
          initialValue.items,
        )
          ? initialValue.items
          : [];

      setItems(
        initialItems.length > 0
          ? initialItems.map(
              (item) => ({
                product_id:
                  item.product_id ||
                  "",

                product_name:
                  item.product_name ||
                  "",

                description:
                  item.description ||
                  "",

                quantity:
                  numberValue(
                    item.quantity,
                  ),

                unit:
                  item.unit ||
                  "",

                unit_price:
                  numberValue(
                    item.unit_price,
                  ),

                discount:
                  numberValue(
                    item.discount,
                  ),

                tax:
                  numberValue(
                    item.tax,
                  ),

                subtotal:
                  numberValue(
                    item.subtotal,
                  ),

                notes:
                  item.notes ||
                  "",
              }),
            )
          : [
              createEmptyItem(),
            ],
      );

      return;
    }

    setUnitUuid("");
    setSupplierUuid("");
    setPoNumber("");
    setPoDate(today());
    setExpectedDeliveryDate("");
    setNotes("");
    setDiscount(0);
    setTax(0);
    setShippingCost(0);
    setStatus("draft");

    setItems([
      createEmptyItem(),
    ]);

    setProducts([]);
    setProductError(null);
  }, [
    open,
    initialValue,
  ]);

  /* ===================================================
     LOAD PRODUCTS BY UNIT
  =================================================== */

  useEffect(() => {
    if (
      !open ||
      !unitUuid
    ) {
      setProducts([]);
      setLoadingProducts(false);
      return;
    }

    let cancelled = false;

    const loadProducts =
      async () => {
        setLoadingProducts(true);
        setProductError(null);

        try {
          const response =
            await fetch(
              `${API_BASE}/products?unit_uuid=${encodeURIComponent(
                unitUuid,
              )}`,
              {
                credentials:
                  "include",
              },
            );

          if (!response.ok) {
            throw new Error(
              "Gagal memuat product unit.",
            );
          }

          const result =
            await response.json();

          const list =
            Array.isArray(
              result,
            )
              ? result
              : Array.isArray(
                    result?.data,
                  )
                ? result.data
                : [];

          if (cancelled) {
            return;
          }

          const normalized: PurchaseOrderProduct[] =
            list
              .filter(
                (product: any) =>
                  product &&
                  product.id,
              )
              .filter(
                (product: any) =>
                  product.is_active !==
                  false,
              )
              .map(
                (
                  product: any,
                ) => ({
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

          setProducts(
            normalized,
          );
        } catch (error: unknown) {
          if (cancelled) {
            return;
          }

          const message =
            error instanceof Error
              ? error.message
              : "Gagal memuat product.";

          setProducts([]);
          setProductError(
            message,
          );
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
  }, [
    open,
    unitUuid,
  ]);

  /* ===================================================
     SUPPLIER OPTIONS
  =================================================== */

  const supplierOptions =
    useMemo(
      () =>
        suppliers
          .filter(
            (supplier) =>
              supplier.is_active !==
              false,
          )
          .map(
            (supplier) => ({
              value:
                supplier.supplier_uuid,

              label:
                supplier.legal_name
                  ? `${supplier.name} — ${supplier.legal_name}`
                  : supplier.name,
            }),
          ),
      [suppliers],
    );

  /* ===================================================
     UNIT OPTIONS
  =================================================== */

  const unitOptions =
    useMemo(
      () =>
        units
          .filter(
            (unit) =>
              unit.is_active !==
              false,
          )
          .map(
            (unit) => ({
              value:
                unit.unit_uuid,

              label:
                unit.unit_name ||
                unit.name ||
                unit.unit_uuid,
            }),
          ),
      [units],
    );

  /* ===================================================
     ITEM HANDLERS
  =================================================== */

  const handleItemChange = (
    index: number,
    item: PurchaseOrderItemValue,
  ) => {
    setItems(
      (previous) =>
        previous.map(
          (
            current,
            itemIndex,
          ) =>
            itemIndex === index
              ? item
              : current,
        ),
    );
  };

  const handleRemoveItem = (
    index: number,
  ) => {
    setItems(
      (previous) => {
        if (
          previous.length <= 1
        ) {
          return [
            createEmptyItem(),
          ];
        }

        return previous.filter(
          (
            _,
            itemIndex,
          ) =>
            itemIndex !== index,
        );
      },
    );
  };

  const handleAddItem =
    () => {
      setItems(
        (previous) => [
          ...previous,
          createEmptyItem(),
        ],
      );
    };

  /* ===================================================
     TOTALS
  =================================================== */

  const itemsSubtotal =
    useMemo(
      () =>
        items.reduce(
          (
            total,
            item,
          ) =>
            total +
            numberValue(
              item.subtotal,
            ),
          0,
        ),
      [items],
    );

  const grandTotal =
    Math.max(
      itemsSubtotal -
        numberValue(
          discount,
        ) +
        numberValue(tax) +
        numberValue(
          shippingCost,
        ),
      0,
    );

  /* ===================================================
     SUBMIT
  =================================================== */

  const handleSubmit = async (
    submitStatus?: PurchaseOrderStatus,
  ) => {
    if (!unitUuid) {
      return;
    }

    if (!supplierUuid) {
      return;
    }

    const validItems =
      items.filter(
        (item) =>
          Boolean(
            item.product_id,
          ) &&
          Boolean(
            item.description?.trim(),
          ) &&
          numberValue(
            item.quantity,
          ) > 0 &&
          numberValue(
            item.unit_price,
          ) >= 0,
      );

    if (
      validItems.length ===
      0
    ) {
      return;
    }

    await onSubmit({
      unit_uuid:
        unitUuid,

      supplier_uuid:
        supplierUuid,

      po_number:
        poNumber.trim() ||
        undefined,

      po_date:
        poDate ||
        undefined,

      expected_delivery_date:
        expectedDeliveryDate ||
        undefined,

      notes:
        notes.trim() ||
        undefined,

      discount:
        numberValue(
          discount,
        ),

      tax:
        numberValue(tax),

      shipping_cost:
        numberValue(
          shippingCost,
        ),

      status:
        submitStatus ||
        status,

      items:
        validItems,
    });
  };

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <Drawer
      open={open}
      onClose={() => {
        if (!submitting) {
          onClose();
        }
      }}
      title={
        isEdit
          ? "Edit Purchase Order"
          : "Buat Purchase Order"
      }
      description="Buat dan kelola pesanan pembelian berdasarkan unit usaha, supplier, dan product."
      size="lg"
      contentClassName="
        px-4
        pb-8
        pt-5
        sm:px-5
      "
      footer={
        <div
          className="
            flex
            flex-col
            gap-2
            sm:flex-row
            sm:justify-end
          "
        >
          <ActionButton
            variant="outline"
            disabled={submitting}
            onClick={onClose}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="outline"
            disabled={submitting}
            onClick={() =>
              handleSubmit(
                "draft",
              )
            }
          >
            <Save size={15} />
            Simpan Draft
          </ActionButton>

          <ActionButton
            disabled={submitting}
            onClick={() =>
              handleSubmit(
                "submitted",
              )
            }
          >
            <Send size={15} />
            Ajukan PO
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-5">

        {/* =================================================
            INFORMASI PO
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div className="mb-4">
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Informasi Purchase Order
            </h3>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Tentukan unit usaha dan
              supplier untuk PO ini.
            </p>
          </div>

          <div className="space-y-4">

            {/* UNIT */}

            <SearchableSelect
              label="Unit Usaha"
              value={unitUuid}
              options={unitOptions}
              onChange={(value) => {
                const nextValue =
                  Array.isArray(value)
                    ? value[0] ?? ""
                    : value;

                setUnitUuid(
                  nextValue,
                );

                setProducts([]);
                setProductError(
                  null,
                );

                setItems(
                  (previous) =>
                    previous.map(
                      (item) => ({
                        ...item,
                        product_id:
                          "",
                        product_name:
                          "",
                        description:
                          "",
                        unit: "",
                        unit_price:
                          0,
                        subtotal:
                          0,
                      }),
                    ),
                );
              }}
              disabled={submitting}
              placeholder="Pilih unit usaha"
            />

            {/* SUPPLIER */}

            <SearchableSelect
              label="Supplier"
              value={supplierUuid}
              options={supplierOptions}
              onChange={(value) => {
                const nextValue =
                  Array.isArray(value)
                    ? value[0] ?? ""
                    : value;

                setSupplierUuid(
                  nextValue,
                );
              }}
              disabled={submitting}
              placeholder="Pilih supplier"
            />

            {/* PO NUMBER */}

            <TextInput
              label="Nomor PO"
              value={poNumber}
              onChange={(value) =>
                setPoNumber(value)
              }
              disabled={submitting}
              placeholder="Kosongkan jika nomor dibuat otomatis"
            />

            {/* DATE */}

            <div
              className="
                grid
                grid-cols-1
                gap-3
                sm:grid-cols-2
              "
            >
              <TextInput
                label="Tanggal PO"
                type="date"
                value={poDate}
                onChange={(value) =>
                  setPoDate(value)
                }
                disabled={submitting}
              />

              <TextInput
                label="Perkiraan Pengiriman"
                type="date"
                value={
                  expectedDeliveryDate
                }
                onChange={(value) =>
                  setExpectedDeliveryDate(
                    value,
                  )
                }
                disabled={submitting}
              />
            </div>
          </div>
        </section>

        {/* =================================================
            PRODUCT SECTION
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <div
            className="
              mb-4
              flex
              items-start
              justify-between
              gap-3
            "
          >
            <div>
              <h3
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Product yang Dipesan
              </h3>

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-muted)]
                "
              >
                Product otomatis difilter
                berdasarkan unit usaha yang
                dipilih.
              </p>
            </div>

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
              <ShoppingCart
                size={17}
              />
            </div>
          </div>

          {!unitUuid ? (
            <div
              className="
                rounded-xl
                border
                border-dashed
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-4
                py-6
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
                Pilih unit usaha terlebih
                dahulu.
              </p>

              <p
                className="
                  mt-1
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Product akan muncul sesuai
                unit yang dipilih.
              </p>
            </div>
          ) : loadingProducts ? (
            <div
              className="
                rounded-xl
                border
                border-dashed
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-4
                py-6
                text-center
                text-xs
                text-[var(--text-soft)]
              "
            >
              Memuat product...
            </div>
          ) : productError ? (
            <div
              className="
                rounded-xl
                border
                border-[var(--danger)]/20
                bg-[var(--danger)]/5
                px-4
                py-4
                text-xs
                text-[var(--danger)]
              "
            >
              {productError}
            </div>
          ) : products.length ===
            0 ? (
            <div
              className="
                rounded-xl
                border
                border-dashed
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-4
                py-7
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
                Belum ada product untuk
                unit ini.
              </p>

              <p
                className="
                  mt-1
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Tambahkan product baru
                terlebih dahulu.
              </p>

              {onAddProduct && (
                <div className="mt-4">
                  <ActionButton
                    variant="outline"
                    disabled={
                      submitting
                    }
                    onClick={() =>
                      onAddProduct(
                        unitUuid,
                      )
                    }
                    className="justify-center"
                  >
                    <Plus
                      size={15}
                    />
                    Tambah Product Baru
                  </ActionButton>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {items.map(
                (
                  item,
                  index,
                ) => (
									<PurchaseOrderItemForm
										key={`${index}-${item.product_id || "new"}`}
										item={item}
										products={products}
										index={index}
										disabled={submitting}
										onChange={handleItemChange}
										onRemove={handleRemoveItem}
										onAddProduct={
											onAddProduct
												? () => onAddProduct(unitUuid)
												: undefined
										}
									/>
                ),
              )}

              <ActionButton
                variant="outline"
                disabled={submitting}
                onClick={
                  handleAddItem
                }
                className="
                  w-full
                  justify-center
                "
              >
                <Plus size={15} />
                Tambah Item
              </ActionButton>
            </div>
          )}
        </section>

        {/* =================================================
            TOTAL
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <h3
            className="
              mb-4
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Ringkasan Pembayaran
          </h3>

          <div className="space-y-3">

            <div
              className="
                flex
                items-center
                justify-between
                gap-4
                text-sm
              "
            >
              <span className="text-[var(--text-soft)]">
                Subtotal Item
              </span>

              <span className="font-medium text-[var(--fg)]">
                {formatCurrency(
                  itemsSubtotal,
                )}
              </span>
            </div>

            <TextInput
              label="Diskon PO"
              type="number"
              min="0"
              step="0.01"
              value={discount}
              onChange={(value) =>
                setDiscount(
                  Math.max(
                    numberValue(
                      value,
                    ),
                    0,
                  ),
                )
              }
              disabled={submitting}
            />

            <TextInput
              label="Pajak PO"
              type="number"
              min="0"
              step="0.01"
              value={tax}
              onChange={(value) =>
                setTax(
                  Math.max(
                    numberValue(
                      value,
                    ),
                    0,
                  ),
                )
              }
              disabled={submitting}
            />

            <TextInput
              label="Biaya Pengiriman"
              type="number"
              min="0"
              step="0.01"
              value={shippingCost}
              onChange={(value) =>
                setShippingCost(
                  Math.max(
                    numberValue(
                      value,
                    ),
                    0,
                  ),
                )
              }
              disabled={submitting}
            />

            <div
              className="
                mt-4
                flex
                items-center
                justify-between
                gap-4
                rounded-xl
                bg-[var(--brand-primary-soft)]
                px-4
                py-4
              "
            >
              <span
                className="
                  text-xs
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Grand Total
              </span>

              <span
                className="
                  text-lg
                  font-bold
                  text-[var(--primary)]
                "
              >
                {formatCurrency(
                  grandTotal,
                )}
              </span>
            </div>
          </div>
        </section>

        {/* =================================================
            NOTES
        ================================================= */}

        <section
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:p-5
          "
        >
          <h3
            className="
              mb-4
              text-sm
              font-semibold
              text-[var(--fg)]
            "
          >
            Catatan PO
          </h3>

          <TextInput
            label="Catatan"
            value={notes}
            onChange={(value) =>
              setNotes(value)
            }
            disabled={submitting}
            placeholder="Catatan tambahan untuk purchase order"
          />
        </section>

      </div>
    </Drawer>
  );
}