//========================================================================
// D:\aruna\apps\web\components\company\units\orders\SmartOrderBuilder.tsx
//========================================================================

"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  calculate,
  validate,
  mergeCartItems,
  formatRupiah,
  ProductSchema,
} from "@/lib/order-engine";

type ExtendedProduct = ProductSchema & {
  image?: string;
  type?: string;
  unit?: string;
};
import { LayoutGrid, List } from "lucide-react";
import DynamicCalculatorForm from "./DynamicCalculatorForm";
import TotalsOrder from "./TotalsOrder";

import ActionButton from "@/components/ui/buttons/ActionButton";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import ProductCard from "@/components/public/product/ProductCard";

export type CartItem = {
  id: string;
  productId: string;
  name: string;
  price: number;
  qty: number;
  meta: any;
};

// UBAH PROPS:

export default function SmartOrderBuilder({
  unitId,
  products,
  customer,
  onTotalChange,
  onCartChange,
  onDpChange,
}: {
  unitId: string;
  products: ExtendedProduct[];
  customer: any;
  onTotalChange?: (val: number) => void;
  onCartChange?: (cart: CartItem[]) => void;
  onDpChange?: (val: number) => void;
}) {
  const router = useRouter();
  const [dp, setDp] = useState(0);
  const [selected, setSelected] = useState<ProductSchema | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [values, setValues] = useState<any>({});
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");  
  const [showDropdown, setShowDropdown] = useState(false);

  /* ================= CALC ================= */
  const result = useMemo(() => {
    if (!selected) return null;

    return calculate(selected, {
      ...values,
      qty: Number(values.qty || 1),
    });
  }, [selected, values]);

  /* ================= ACTION ================= */
  const handleSelect = (p: ProductSchema) => {
    setSelected(p);
    setValues({});
    setEditingItem(null);
  };

  const handleAdd = () => {
    if (!selected || !result) return;
    if (
      !validate(selected, {
        ...values,
        qty: Number(values.qty || 1),
      })
    ) return;

    const newItem: CartItem = {
      id: editingItem?.id || Date.now().toString(),
      productId: selected.id,
      name: selected.name,
      price: result.price,
      qty: 1,
      meta: {
        ...values,

        width: values.width ? Number(values.width) : null,
        height: values.height ? Number(values.height) : null,
        depth: values.depth ? Number(values.depth) : null,
        qty: values.qty ? Number(values.qty) : 1,

        area:
          values.width && values.height
            ? Number(values.width) * Number(values.height)
            : null,

        volume:
          values.width && values.height && values.depth
            ? Number(values.width) *
              Number(values.height) *
              Number(values.depth)
            : null,
      },
    };

    setCart((prev) => {
      if (editingItem) {
        return prev.map((i) => (i.id === editingItem.id ? newItem : i));
      }
      return mergeCartItems(prev, newItem);
    });

    setSelected(null);
    setValues({});
    setEditingItem(null);
  };

  const handleRemove = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  /* ================= TOTAL ================= */
  const subtotal = useMemo(() => {
    return cart.reduce((s, i) => s + i.price, 0);
  }, [cart]);

  const taxRate = 11;
  const serviceRate = 5;

  const tax = (subtotal * taxRate) / 100;
  const serviceFee = (subtotal * serviceRate) / 100;

  const grandTotal = subtotal + tax + serviceFee;
  useEffect(() => {
    if (onTotalChange) {
      onTotalChange(grandTotal);
    }
  }, [grandTotal]);  

  useEffect(() => {
    if (onCartChange) {
      onCartChange(cart);
    }
  }, [cart]);

  useEffect(() => {
    const handleClick = () => setShowDropdown(false);
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  useEffect(() => {
    if (onDpChange) {
      onDpChange(dp);
    }
  }, [dp]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  /* ================= Render Meta ================= */
  const renderMeta = (meta: any, product: any) => {
    if (!meta) return "";

    const calcType = (
      product?.calculationType ||
      product?.calculation_type ||
      ""
    ).toLowerCase();

    const pricingUnit = (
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
      pricingUnit.includes("cm") ||
      calcType.startsWith("cm")
    ) {
      unit = "cm";
    } else if (
      pricingUnit.includes("mm") ||
      calcType.startsWith("mm")
    ) {
      unit = "mm";
    }

    const areaUnit = `${unit}²`;
    const volumeUnit = `${unit}³`;

    const parts: string[] = [];

    if (meta.width && meta.height && meta.depth) {
      const volume =
        Number(meta.width) *
        Number(meta.height) *
        Number(meta.depth);

      parts.push(
        `${meta.width} x ${meta.height} x ${meta.depth} ${unit}`
      );

      parts.push(
        `${volume.toLocaleString("id-ID")} ${volumeUnit}`
      );
    }

    else if (meta.width && meta.height) {
      const area =
        Number(meta.width) *
        Number(meta.height);

      parts.push(
        `${meta.width} x ${meta.height} ${unit}`
      );

      parts.push(
        `${area.toLocaleString("id-ID")} ${areaUnit}`
      );
    }

    else if (meta.width) {
      parts.push(`${meta.width} ${unit}`);
    }

    if (meta.qty) {
      parts.push(
        `Qty: ${meta.qty} ${qtyUnit}`
      );
    }

    return parts.join(" | ");
  };
  /* ================= UI ================= */
  return (
    <div className="flex flex-col gap-6">
      <div className="grid xl:grid-cols-2 gap-6">
        <div className="flex flex-col gap-4">
          <div className="border rounded-2xl p-5 shadow-sm">
            <div className="relative mb-4">
              <input
                type="text"
                placeholder="Cari & pilih produk..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setShowDropdown(true);
                }}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />

              {/* 🔽 DROPDOWN */}
              {showDropdown && search && (
                <div className="absolute z-10 w-full bg-white border rounded-lg mt-1 max-h-60 overflow-auto shadow">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          handleSelect(p);      // 🔥 langsung isi form
                          setSearch(p.name);    // isi input
                          setShowDropdown(false);
                        }}
                        className="flex items-center gap-2 p-2 hover:bg-gray-100 cursor-pointer"
                      >
                        <img
                          src={p.image || "/no-image.png"}
                          className="w-8 h-8 object-cover rounded"
                        />
                        <div className="flex-1 text-sm">
                          {p.name}
                        </div>
                        <div className="text-xs text-gray-400">
                          {p.unit}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 text-sm text-gray-400">
                      Produk tidak ditemukan
                    </div>
                  )}
                </div>
              )}
            </div>
            {!selected && (
              <div className="text-gray-400 text-center py-10">
                Pilih produk terlebih dahulu
              </div>
            )}

            {selected && (
              <div className="flex flex-col gap-4">

                {/* HEADER */}
                <div>
                  <div className="text-lg font-bold">{selected.name}</div>
                  <div className="text-sm text-gray-500">
                    {selected.description}
                  </div>
                </div>

                {/* FORM */}
                <DynamicCalculatorForm
                  product={selected}
                  values={values}
                  onChange={setValues}
                />

                {/* RESULT */}
                {result && (
                  <div className="bg-teal-50 border rounded-xl p-4">
                    <div className="text-sm text-gray-500">Total</div>
                    <div className="text-2xl font-bold text-teal-600">
                      {formatRupiah(result.price)}
                    </div>
                  </div>
                )}

                {/* ACTION */}
                <div className="flex justify-end gap-2">
                  <ActionButton variant="ghost" onClick={() => setSelected(null)}>
                    Batal
                  </ActionButton>
                  <ActionButton
                    onClick={handleAdd}
                    disabled={
                      !selected ||
                      !validate(selected, {
                        ...values,
                        qty: Number(values.qty || 1),
                      })
                    }
                  >
                    Tambah Pesanan
                  </ActionButton>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ================= RIGHT: CART ================= */}
        <div className="flex flex-col gap-4">
          <div className="border rounded-2xl p-5 shadow-sm flex flex-col gap-4">

            {/* CUSTOMER */}
            <div className="border-b pb-3">
              <div className="font-semibold text-sm">
                {customer?.name || "-"}
              </div>
              <div className="text-xs text-gray-500">
                {customer?.phone} • {customer?.email}
              </div>
            </div>

            {/* ITEMS */}
            <div className="flex flex-col gap-2 max-h-[300px] overflow-auto">
              {cart.map((c) => (
                <div
                  key={c.id}
                  onDoubleClick={() => handleRemove(c.id)} // ✅ TAMBAH INI
                  className="border rounded-xl p-3 flex justify-between items-center cursor-pointer hover:bg-red-50"
                >
                  <div>
                    <div className="font-medium">{c.name}</div>
                    <div className="text-xs text-gray-500">
                      {renderMeta(c.meta, products.find(p => p.id === c.productId))}
                    </div>                    
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="text-teal-600 font-semibold">
                      {formatRupiah(c.price)}
                    </div>
                  </div>
                </div>
              ))}

              {cart.length === 0 && (
                <div className="text-center text-gray-400 py-10">
                  Belum ada pesanan
                </div>
              )}
            </div>

            {/* TOTAL */}
            <TotalsOrder
              subtotal={subtotal}
              tax={tax}
              serviceFee={serviceFee}
              total={grandTotal}
              taxRate={taxRate}
              serviceRate={serviceRate}
              dp={dp}
              onDpChange={setDp}
            />
          </div>
        </div>
      </div>

      {/* ================= PRODUCT LIST (FULL) ================= */}
      <div className="border rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">

          {/* SEARCH */}
          <input
            type="text"
            placeholder="Cari produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 border rounded-lg px-3 py-2 text-sm"
          />

          {/* VIEW MODE */}
          <div className="flex items-center gap-1 ml-auto">

            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg ${
                viewMode === "grid"
                  ? "bg-teal-500 text-white"
                  : "bg-muted"
              }`}
            >
              <LayoutGrid size={16} />
            </button>

            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg ${
                viewMode === "list"
                  ? "bg-teal-500 text-white"
                  : "bg-muted"
              }`}
            >
              <List size={16} />
            </button>
          </div>
        </div>

        {viewMode === "grid" ? (
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-3">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                className="relative cursor-pointer"
                onClick={() => handleSelect(p)}
              >
                {/* ACTION */}
                <div className="absolute top-2 right-2 z-30">
                  <RowActionMenu
                    actions={[
                      {
                        label: "Preview",
                        onClick: () => {
                          if (p.type !== "assembled") return;

                          const realId = String(p.id).replace("assembled-", "");

                          router.push(
                            `/dashboard/${unitId}/jasa-produksi/pesanan/${realId}/preview`
                          );
                        },
                      },
                    ]}
                  />
                </div>

                {/* CARD */}
                <div className="pointer-events-none">
                  <ProductCard
                    slug="#"
                    name={p.name}
                    image={p.image || "/no-image.png"}
                    tenant={`Produk / ${p.unit || "-"}`}
                    price={p.price}
                    priceMode="SIMPLE"
                    isActive
                    hideRating
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (

          /* 🔥 LIST MODE */
          <div className="flex flex-col gap-2">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                className="border rounded-xl px-4 py-3 bg-white flex items-center gap-3 cursor-pointer hover:bg-gray-50"
                onClick={() => handleSelect(p)}
              >
                {/* AKSI */}
                <div onClick={(e) => e.stopPropagation()}>
                  <RowActionMenu
                    actions={[
                      {
                        label: "Preview",
                        onClick: () => {
                          if (p.type !== "assembled") return;

                          const realId = String(p.id).replace("assembled-", "");

                          router.push(
                            `/dashboard/${unitId}/jasa-produksi/pesanan/${realId}/preview`
                          );
                        },
                      },
                    ]}
                  />
                </div>

                {/* FOTO */}
                <img
                  src={p.image || "/no-image.png"}
                  className="w-14 h-14 rounded-lg border object-cover"
                />

                {/* DATA */}
                <div className="flex-1 flex items-center gap-3 min-w-0 text-sm">
                  <div className="font-semibold truncate max-w-[220px]">
                    {p.name}
                  </div>
                  <div className="text-gray-400">II</div>
                  <div className="text-gray-600 whitespace-nowrap">
                    Produk Rakitan
                  </div>
                  <div className="text-gray-400">II</div>
                  <div className="text-gray-600 whitespace-nowrap">
                    Satuan : {p.unit || "-"}
                  </div>
                </div>

                {/* HARGA */}
                <div className="font-bold text-emerald-600 whitespace-nowrap">
                  {formatRupiah(p.price)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}