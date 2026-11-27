//===============================================================
// apps\web\shared\unit-features\pesanan\components\SmartOrderBuilder.tsx
//===============================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import {
  Calculator,
  PackageSearch,
  ShoppingCart,
  Sparkles,
} from "lucide-react";

import {
  calculate,
  validate,
  mergeCartItems,
  formatRupiah,
} from "@/lib/order-engine";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import EmptyState from "@/components/ui/common/EmptyState";

import SmartOrderProductBuilder from "./SmartOrderProductBuilder";
import SmartOrderProductList from "./SmartOrderProductList";
import SmartOrderCart from "./SmartOrderCart";

// =====================================================
// MODE
// =====================================================

export type SmartOrderMode =
  | "TENANT"
  | "UNIT";

// =====================================================
// PRODUCT TYPE
// =====================================================

export type ExtendedProduct =
  import("@/lib/order-engine").ProductSchema & {
    image?: string;
    product_id?: string;
    variant_id?: string | null;
    type?: string;
    unit?: string;
    calculationType?: string;
    calculation_type?: string;
    pricing_unit_name?: string;
    unitType?: string;
    unit_name?: string;

    assembled_id?: string | null;
    assembledId?: string | null;

    materials?: any[];
    costing?: {
      overhead_value?: number;
      labor_value?: number;
      profit_value?: number;
      total_cost?: number;
      estimated_price?: number;
    } | null;
  };

// =====================================================
// CART ITEM
// =====================================================

export type CartItem = {
  id: string;
  productId: string;
  product_id?: string;
  variant_id?: string | null;
  name: string;
  price: number;
  qty: number;
  meta: Record<string, unknown>;
  tenant_id?: string | null;
  unit_uuid?: string | null;
  product_type?: string;
  assembled_id?: string | null;
  assembled_spec?: {
    materials: unknown[];
    overhead?: number;
    labor?: number;
    profit?: number;
    subtotal_material?: number;
    total_price?: number;
  } | null;
};

// =====================================================
// PROPS
// =====================================================

export type SmartOrderBuilderProps = {
  mode: SmartOrderMode;
  entityId: string;
  tenantId?: string | null;
  unitUuid?: string | null;
  products: ExtendedProduct[];
  customer: any;
  onTotalChange?: (val: number) => void;
  onCartChange?: (cart: CartItem[]) => void;
  onDpChange?: (val: number) => void;
};

// =====================================================
// COMPONENT
// =====================================================

export default function SmartOrderBuilder({
  mode,
  entityId,
  tenantId,
  unitUuid,
  products,
  customer,
  onTotalChange,
  onCartChange,
  onDpChange,
}: SmartOrderBuilderProps) {
  const router = useRouter();

  // ===================================================
  // NORMALIZE OWNERSHIP
  // ===================================================

  const ownership = useMemo(() => {
    if (mode === "TENANT") {
      return {
        tenant_id:
          tenantId ||
          entityId ||
          null,

        unit_uuid: null,
      };
    }

    return {
      tenant_id: null,

      unit_uuid:
        unitUuid ||
        entityId ||
        null,
    };
  }, [
    mode,
    entityId,
    tenantId,
    unitUuid,
  ]);

  // ===================================================
  // STATE
  // ===================================================

  const [dp, setDp] = useState(0);
  const [selected, setSelected] = useState<ExtendedProduct | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [values, setValues] = useState<Record<string, any>>({});
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // ===================================================
  // VALID OWNERSHIP
  // ===================================================

  const hasValidOwnership =
    mode === "TENANT"
      ? Boolean(ownership.tenant_id) && !ownership.unit_uuid
      : Boolean(ownership.unit_uuid) && !ownership.tenant_id;

  // ===================================================
  // CALCULATION
  // ===================================================

  const result = useMemo(() => {
    if (!selected) {
      return null;
    }

    return calculate(
      selected,
      {
        ...values,
        qty: Number(
          values.qty || 1,
        ),
      },
    );
  }, [
    selected,
    values,
  ]);

  // ===================================================
  // SELECT PRODUCT
  // ===================================================
  const handleSelect = (
    product: ExtendedProduct,
  ) => {
    setSelected(product);

    if (product.type === "assembled") {
      const materials = Array.isArray(product.materials)
        ? product.materials.filter(
            (material: any) =>
              material &&
              typeof material === "object" &&
              !Array.isArray(material),
          )
        : [];

      const costing = product.costing ?? {};

      const overhead = Number(
        costing.overhead_value ??
          (costing as any).overhead_cost ??
          0,
      );

      const labor = Number(
        costing.labor_value ??
          (costing as any).labor_cost ??
          0,
      );

      const profit = Number(
        costing.profit_value ??
          (costing as any).profit_cost ??
          0,
      );

      const subtotalMaterial = materials.reduce(
        (sum: number, item: any) =>
          sum +
          Number(item.quantity ?? 0) *
            Number(
              item.cost_per_unit ??
                item.unit_price ??
                0,
            ),
        0,
      );

      const totalPrice = Number(
        costing.estimated_price ??
          costing.total_cost ??
          product.price ??
          0,
      );

      setValues({
        assembled_spec: {
          materials,
          overhead,
          labor,
          profit,
          subtotal_material: subtotalMaterial,
          total_price: totalPrice,
        },
      });
    } else {
      setValues({});
    }

    setEditingItem(null);
  };

  // ===================================================
  // GET ASSEMBLED TEMPLATE ID
  // ===================================================

  const getAssembledId = (
    product: ExtendedProduct,
  ): string | null => {
    if (
      product.type !==
      "assembled"
    ) {
      return (
        product.assembled_id ||
        product.assembledId ||
        null
      );
    }

    const rawId =
      String(
        product.id || "",
      );

    if (
      rawId.startsWith(
        "assembled-",
      )
    ) {
      return rawId.replace(
        "assembled-",
        "",
      );
    }

    return (
      product.assembled_id ||
      product.assembledId ||
      rawId ||
      null
    );
  };

  // ===================================================
  // BUILD CART META
  // ===================================================

  const buildMeta = (
    sourceValues: Record<string, any>,
  ): Record<string, unknown> => {
    const width =
      sourceValues.width
        ? Number(
            sourceValues.width,
          )
        : null;

    const height =
      sourceValues.height
        ? Number(
            sourceValues.height,
          )
        : null;

    const depth =
      sourceValues.depth
        ? Number(
            sourceValues.depth,
          )
        : null;

    const qty =
      sourceValues.qty
        ? Number(
            sourceValues.qty,
          )
        : 1;

    return {
      ...sourceValues,
      width,
      height,
      depth,
      qty,
      area:
        width !== null &&
        height !== null
          ? width * height
          : null,

      volume:
        width !== null &&
        height !== null &&
        depth !== null
          ? width *
            height *
            depth
          : null,
    };
  };

  // ===================================================
  // ADD / UPDATE CART
  // ===================================================

  const handleAdd = () => {
    if (
      !selected ||
      !result ||
      !hasValidOwnership
    ) {
      return;
    }

    const calculationValues = {
      ...values,

      qty: Number(
        values.qty || 1,
      ),
    };

    if (
      !validate(
        selected,
        calculationValues,
      )
    ) {
      return;
    }

    const isAssembled =
      selected.type ===
      "assembled";

    const quantity =
      Number(
        values.qty || 1,
      );

    const itemTotal =
      Number(
        result.price || 0,
      );

    const newItem: CartItem = {
      id:
        editingItem?.id ||
        `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`,

      productId: selected.id,
      product_id: selected.product_id || selected.id,
      variant_id: selected.variant_id || null,
      name: selected.name,
      price: itemTotal,
      qty: quantity,
      meta: buildMeta(values),
      tenant_id: ownership.tenant_id,
      unit_uuid: ownership.unit_uuid,
      product_type:
        isAssembled
          ? "assembled"
          : "product",

      assembled_id:
        isAssembled
          ? getAssembledId(
              selected,
            )
          : null,

      assembled_spec:
        isAssembled &&
        values.assembled_spec
          ? {
              materials: Array.isArray(
                values.assembled_spec.materials,
              )
                ? values.assembled_spec.materials
                    .filter(
                      (material: any) =>
                        material &&
                        typeof material === "object" &&
                        !Array.isArray(material),
                    )
                    .map((material: any) => ({
                      id: material.id ?? null,
                      product_id: material.product_id ?? null,
                      variant_id: material.variant_id ?? null,
                      name: material.name ?? "",
                      quantity: Number(material.quantity ?? 0),
                      cost_per_unit: Number(material.cost_per_unit ?? 0),
                      coefficient: Number(material.coefficient ?? 0),
                      unit_price: Number(material.unit_price ?? 0),
                      unit_name: material.unit_name ?? "",
                    }))
                : [],
              overhead: Number(values.assembled_spec.overhead ?? 0),
              labor: Number(values.assembled_spec.labor ?? 0),
              profit: Number(values.assembled_spec.profit ?? 0),
              subtotal_material: Number(values.assembled_spec.subtotal_material ?? 0),
              total_price: Number(values.assembled_spec.total_price ?? itemTotal),
            }
          : null,
    };

    setCart((prev) => {
      if (editingItem) {
        return prev.map(
          (item) =>
            item.id ===
            editingItem.id
              ? newItem
              : item,
        );
      }

      return mergeCartItems(
        prev,
        newItem,
      );
    });
    setSelected(null);
    setValues({});
    setEditingItem(null);
  };

  // ===================================================
  // REMOVE CART
  // ===================================================

  const handleRemove = (
    id: string,
  ) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          item.id !== id,
      ),
    );
  };

  // ===================================================
  // TOTAL
  // ===================================================

  const subtotal = useMemo(() => {
    return cart.reduce(
      (sum, item) =>
        sum +
        Number(
          item.price || 0,
        ),
      0,
    );
  }, [cart]);

  const taxRate = 11;
  const serviceRate = 5;
  const tax =
    (subtotal *
      taxRate) /
    100;

  const serviceFee =
    (subtotal *
      serviceRate) /
    100;

  const grandTotal =
    subtotal +
    tax +
    serviceFee;

  // ===================================================
  // TOTAL CALLBACK
  // ===================================================

  useEffect(() => {
    onTotalChange?.(
      grandTotal,
    );
  }, [
    grandTotal,
    onTotalChange,
  ]);

  // ===================================================
  // CART CALLBACK
  // ===================================================

  useEffect(() => {
    onCartChange?.(cart);
  }, [
    cart,
    onCartChange,
  ]);

  // ===================================================
  // DP CALLBACK
  // ===================================================

  useEffect(() => {
    onDpChange?.(dp);
  }, [
    dp,
    onDpChange,
  ]);

  // ===================================================
  // RENDER META
  // ===================================================

  const renderMeta = (
    meta:
      | Record<string, any>
      | null
      | undefined,
    product: ExtendedProduct,
  ) => {
    if (!meta) {
      return "";
    }

    const calcType =
      (
        product?.calculationType ||
        product?.calculation_type ||
        ""
      ).toLowerCase();

    const pricingUnit =
      (
        product?.pricing_unit_name ||
        product?.unitType ||
        product?.unit ||
        ""
      ).toLowerCase();

    const qtyUnit =
      product?.unit_name ||
      product?.unit ||
      "Unit";

    let unit = "m";

    if (
      pricingUnit.includes(
        "cm",
      ) ||
      calcType.startsWith(
        "cm",
      )
    ) {
      unit = "cm";
    } else if (
      pricingUnit.includes(
        "mm",
      ) ||
      calcType.startsWith(
        "mm",
      )
    ) {
      unit = "mm";
    }

    const areaUnit = `${unit}²`;
    const volumeUnit = `${unit}³`;
    const parts: string[] = [];
    if (
      meta.width &&
      meta.height &&
      meta.depth
    ) {
      const volume =
        Number(meta.width) *
        Number(meta.height) *
        Number(meta.depth);
      parts.push(`${meta.width} x ${meta.height} x ${meta.depth} ${unit}`,);
      parts.push(`${volume.toLocaleString(
          "id-ID",
        )} ${volumeUnit}`,
      );
    } else if (
      meta.width &&
      meta.height
    ) {
      const area =
        Number(meta.width) *
        Number(meta.height);

      parts.push(`${meta.width} x ${meta.height} ${unit}`,);
      parts.push(
        `${area.toLocaleString(
          "id-ID",
        )} ${areaUnit}`,
      );
    } else if (
      meta.width
    ) {
      parts.push(
        `${meta.width} ${unit}`,
      );
    }

    if (meta.qty) {
      parts.push(
        `Qty: ${meta.qty} ${qtyUnit}`,
      );
    }

    return parts.join(
      " | ",
    );
  };

  // ===================================================
  // PREVIEW ASSEMBLED PRODUCT
  // ===================================================

  const handlePreview = (
    product: ExtendedProduct,
  ) => {
    if (
      product.type !==
      "assembled"
    ) {
      return;
    }

    const realId =
      getAssembledId(
        product,
      );

    if (!realId) {
      return;
    }

    router.push(
      `/dashboard/${entityId}/jasa-produksi/pesanan/${realId}/preview`,
    );
  };

  // ===================================================
  // RESET SELECTED PRODUCT
  // ===================================================

  const handleCancelSelected =
    () => {
      setSelected(null);
      setValues({});
      setEditingItem(null);
    };

  // ===================================================
  // EDIT CART ITEM
  // ===================================================

  const handleEditItem = (
    item: CartItem,
  ) => {
    const product =
      products.find(
        (candidate) =>
          candidate.id ===
          item.productId,
      );

    if (!product) {
      return;
    }
    setEditingItem(item);
    setSelected(product);
    setValues({
      ...item.meta,
      assembled_spec:
        item.assembled_spec ||
        undefined,
    });
  };

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div
      className="
        flex
        flex-col
        gap-6
      "
      data-order-mode={mode}
      data-entity-id={entityId}
      data-tenant-id={
        ownership.tenant_id ||
        ""
      }
      data-unit-uuid={
        ownership.unit_uuid ||
        ""
      }
    >
      {/* =================================================
          INVALID OWNERSHIP
      ================================================= */}

      {!hasValidOwnership && (
        <div
          className="
            rounded-2xl
            border
            border-red-200
            bg-red-50
            p-4
            text-sm
            text-red-700
          "
        >
          Konteks pesanan tidak
          valid. Pastikan tenant
          atau unit tersedia
          sesuai mode.
        </div>
      )}

      {/* =================================================
          BUILDER + CART
      ================================================= */}

      <div
        className="
          grid
          gap-6
          xl:grid-cols-2
          xl:items-start
        "
      >
        {/* =================================================
            LEFT: PRODUCT BUILDER
        ================================================= */}

        <section
          className="
            overflow-hidden
            rounded-3xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            shadow-[0_16px_50px_rgba(0,0,0,0.06)]
          "
        >
          {/* =================================================
              BUILDER HEADER
          ================================================= */}

          <div
            className="
              border-b
              border-[var(--border-soft)]
              bg-gradient-to-r
              from-[var(--surface-soft)]
              via-[var(--card)]
              to-[var(--surface-soft)]
              px-5
              py-5
              sm:px-6
            "
          >
            <div
              className="
                flex
                items-start
                gap-3
              "
            >
              <div
                className="
                  relative
                  flex
                  h-11
                  w-11
                  shrink-0
                  items-center
                  justify-center
                  overflow-hidden
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface)]
                  text-[var(--brand-primary)]
                  shadow-sm
                "
              >
                <span
                  className="
                    pointer-events-none
                    absolute
                    inset-0
                    bg-[var(--brand-primary-soft)]
                    opacity-40
                    blur-xl
                  "
                />

                <PackageSearch
                  size={21}
                  strokeWidth={1.8}
                  className="
                    relative
                    z-10
                  "
                />
              </div>

              <div
                className="
                  min-w-0
                  flex-1
                "
              >
                <div
                  className="
                    flex
                    flex-wrap
                    items-center
                    gap-2
                  "
                >
                  <h2
                    className="
                      text-base
                      font-semibold
                      tracking-tight
                      text-[var(--fg)]
                      sm:text-lg
                    "
                  >
                    Pilih Produk
                  </h2>

                  <span
                    className="
                      inline-flex
                      items-center
                      gap-1
                      rounded-full
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface)]
                      px-2
                      py-0.5
                      text-[10px]
                      font-medium
                      uppercase
                      tracking-wider
                      text-[var(--text-soft)]
                    "
                  >
                    <Sparkles
                      size={11}
                    />
                    Smart Builder
                  </span>
                </div>

                <p
                  className="
                    mt-1
                    text-xs
                    leading-5
                    text-[var(--text-soft)]
                    sm:text-sm
                  "
                >
                  Pilih produk untuk
                  menentukan spesifikasi
                  dan menghitung harga
                  secara otomatis.
                </p>
              </div>
            </div>
          </div>

          {/* =================================================
              PRODUCT SELECT
          ================================================= */}

          <div
            className="
              space-y-4
              p-5
              sm:p-6
            "
          >
            <div
              className="
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                p-3
              "
            >
              <SearchableSelect
                placeholder="Pilih produk..."
                searchPlaceholder="Cari nama produk..."
                emptyMessage="Produk tidak ditemukan"
                items={products}
                valueKey="id"
                labelKey="name"
                value={
                  selected?.id ??
                  null
                }
                searchKeys={[
                  "name",
                ]}
                onChange={(
                  _value,
                  item,
                ) => {
                  if (item) {
                    handleSelect(
                      item as ExtendedProduct,
                    );
                  }
                }}
              />
            </div>

            {/* =================================================
                NO PRODUCT SELECTED
            ================================================= */}

            {!selected && (
              <EmptyState
                variant="dashed"
                className="
                  min-h-[260px]
                  px-5
                  py-10
                "
                icon={
                  <div
                    className="
                      relative
                      flex
                      h-16
                      w-16
                      items-center
                      justify-center
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface)]
                      shadow-sm
                    "
                  >
                    <span
                      className="
                        pointer-events-none
                        absolute
                        inset-0
                        rounded-2xl
                        bg-[var(--brand-primary-soft)]
                        opacity-40
                        blur-xl
                      "
                    />

                    <Calculator
                      size={28}
                      strokeWidth={1.5}
                      className="
                        relative
                        z-10
                        text-[var(--brand-primary)]
                      "
                    />
                  </div>
                }
                title="Belum ada produk dipilih"
                description="Pilih produk dari kolom di atas untuk membuka calculator, menentukan spesifikasi, dan mendapatkan harga otomatis."
              />
            )}

            {/* =================================================
                SELECTED PRODUCT BUILDER
            ================================================= */}

            {selected && (
              <SmartOrderProductBuilder
                mode={mode}
                entityId={entityId}
                tenantId={ownership.tenant_id}
                unitUuid={ownership.unit_uuid}
                selected={selected}
                values={values}
                result={result}
                editingItem={editingItem}
                hasValidOwnership={hasValidOwnership}
                onChange={setValues}
                onAdd={handleAdd}
                onCancel={handleCancelSelected}
                formatPrice={formatRupiah}
                validateProduct={validate}
              />
            )}
          </div>
        </section>

        {/* =================================================
            RIGHT: CART
        ================================================= */}

        <section
          className="
            min-w-0
          "
        >
          <SmartOrderCart
            mode={mode}
            entityId={entityId}
            tenantId={ownership.tenant_id}
            unitUuid={ownership.unit_uuid}
            customer={customer}
            cart={cart}
            products={products}
            subtotal={subtotal}
            tax={tax}
            serviceFee={serviceFee}
            total={grandTotal}
            taxRate={taxRate}
            serviceRate={serviceRate}
            dp={dp}
            onDpChange={setDp}
            onEditItem={handleEditItem}
            onRemoveItem={handleRemove}
            renderMeta={renderMeta}
          />
        </section>
      </div>

      {/* =================================================
          PRODUCT CATALOG
      ================================================= */}

      <section
        className="
          overflow-hidden
          rounded-3xl
          border
          border-[var(--border-soft)]
          bg-[var(--card)]
          shadow-[0_12px_40px_rgba(0,0,0,0.04)]
        "
      >
        <div
          className="
            flex
            items-center
            gap-3
            border-b
            border-[var(--border-soft)]
            px-5
            py-4
            sm:px-6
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
              bg-[var(--surface-soft)]
              text-[var(--brand-primary)]
            "
          >
            <ShoppingCart
              size={18}
              strokeWidth={1.8}
            />
          </div>

          <div>
            <h3
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
                sm:text-base
              "
            >
              Katalog Produk
            </h3>

            <p
              className="
                mt-0.5
                text-xs
                text-[var(--text-soft)]
              "
            >
              Pilih produk langsung dari
              katalog.
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <SmartOrderProductList
            products={products}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onSelectProduct={handleSelect}
            onPreview={handlePreview}
          />
        </div>
      </section>
    </div>
  );
}