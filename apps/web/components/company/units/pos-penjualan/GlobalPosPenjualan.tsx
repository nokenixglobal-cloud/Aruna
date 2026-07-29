//==============================================================================
// D:\aruna\apps\web\components\company\units\pos-penjualan\GlobalPosPenjualan.tsx
//==============================================================================

"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { useReactToPrint } from "react-to-print";
import { useParams } from "next/navigation";
import { LayoutGrid, List } from "lucide-react";

import PaymentPosModal from "./PaymentPosModal";
import GlassCard from "@/components/ui/cards/GlassCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import CartTable from "@/components/ui/tables/CartTable";
import TotalsSection from "@/components/ui/common/TotalsSection";
import CustomerInfoForm from "@/components/company/units/pos-penjualan/CustomerInfoForm";
import PosActionFooter from "./PosActionFooter";

export type PosItem = {
  id: string;
  name: string;

  price: number;  
  qty: number;

  unit?: string;  
  units?: {
    unit_id: string;
    name: string;
    price: number;
    is_base?: boolean;
  }[];

  stock?: number;
  warehouse?: string;
  image_url?: string;
};

type Customer = {
  id?: string;
  name?: string;
  phone?: string;
  address?: string;
};

type PendingOrder = {
  id: string;
  order_number: string;
  customer_name?: string;
  customer_phone?: string;
  customer_address?: string;
  dp_amount?: number;
  items: {
    id: string;
    product_id: string;
    name: string;
    quantity: number;
    unit_id?: string;
    price: number;
  }[];
};

export default function GlobalPosPenjualan({
  products = [],
}: {
  products: PosItem[];
}) {
  const params = useParams();
  const unitId = Array.isArray(params?.unitId)
    ? params.unitId[0]
    : params?.unitId;

  const invoiceRef = useRef<HTMLDivElement>(null);
  const [openPayment, setOpenPayment] = useState(false);
  const [sourceOrderId, setSourceOrderId] = useState<string | null>(null);
  /* ================= VIEW MODE ================= */
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
    const saved = localStorage.getItem("pos_view");
    if (saved === "grid" || saved === "list") setViewMode(saved);
  }, []);

  const changeView = (mode: "grid" | "list") => {
    setViewMode(mode);
    localStorage.setItem("pos_view", mode);
  };

  /* ================= SEARCH ================= */
  const [search, setSearch] = useState("");
  const [customers, setCustomers] = useState<any[]>([]);
  const [pendingOrders, setPendingOrders] = useState<PendingOrder[]>([]);
  
  const filteredProducts = useMemo(() => {
    return products.map((p) => ({
      ...p,
      units: Array.isArray(p.units) ? p.units : [],
    })).filter((p) =>
      p.name?.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) =>
      `${c.name} ${c.phone} ${c.code}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [customers, search]);

  const [sourceType, setSourceType] =
    useState<"manual" | "order">("manual");

  const [orderDp, setOrderDp] = useState(0);  
  /* ================= SETTINGS ================= */
  const [taxRate, setTaxRate] = useState(0);
  const [serviceRate, setServiceRate] = useState(0);
  const [defaultDiscount, setDefaultDiscount] = useState(0);

  useEffect(() => {
    if (!unitId) return;

    fetch(`/api/seller/${unitId}/settings/pos-pricing`)
      .then((r) => r.json())
      .then((d) => {
        setTaxRate(Number(d?.tax_rate ?? 0));
        setServiceRate(Number(d?.service_rate ?? 0));
        setDefaultDiscount(Number(d?.default_discount ?? 0));
      })
      .catch(() => {});
  }, [unitId]);

  /* ================= ORDER ================= */
  useEffect(() => {
    if (!unitId) return;

    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/inventory/orders?unit_uuid=${unitId}`,
      {
        credentials: "include",
      }
    )
      .then((r) => r.json())
      .then((res) => {
        const raw = Array.isArray(res)
          ? res
          : res.data || res.orders || res.items || [];

        const mapped = raw
          .filter(
            (o: any) =>
              String(o.status).toLowerCase() ===
              "waiting_payment"
          )
          .map((o: any) => ({
            id: o.id,
            order_number: o.order_number,
            customer_name: o.customer_name,
            customer_phone: o.customer_phone,
            customer_address: o.customer_address,
            dp_amount: Number(o.dp_amount || 0),
            items: o.items || [],
          }));

        setPendingOrders(mapped);
      });
  }, [unitId]);

  /* ================= CART ================= */
  const [cart, setCart] = useState<PosItem[]>([]);
  const [customer, setCustomer] = useState<Customer>({
    name: "",
  });

  const getStock = (id: string) => {
    const p = products.find((x) => x.id === id);
    return p?.stock ?? 0;
  };

  const addToCart = (p: PosItem) => {
    const max = p.stock ?? 0;
    if (max <= 0) return;

    setCart((prev) => {
      const f = prev.find((i) => i.id === p.id);

      if (f) {
        if (f.qty >= (p.stock ?? 0)) return prev;

        // 🔥 ambil units fresh dari product lagi
        const freshUnits = Array.isArray(p.units) ? p.units : [];

        const mappedUnits =
          freshUnits.length > 0
            ? freshUnits.map((u: any) => ({
                unit_id: String(u.unit_id),
                name: String(u.name),
                price: Number(u.price ?? 0),
                is_base: Boolean(u.is_base),
              }))
            : f.units; // fallback ke lama kalau kosong

        return prev.map((i) =>
          i.id === p.id
            ? {
                ...i,
                qty: i.qty + 1,
                units: mappedUnits, // 🔥 INI KUNCI
              }
            : i
        );
      }

      // ✅ pastikan units selalu valid
      const safeUnits = Array.isArray(p.units) && p.units.length > 0
        ? p.units
        : [];

      // ✅ mapping bersih & konsisten
      const mappedUnits =
        safeUnits.length > 0
          ? safeUnits.map((u: any) => ({
              unit_id: String(u.unit_id),
              name: String(u.name),
              price: Number(u.price ?? 0),
              is_base: Boolean(u.is_base),
            }))
          : [
              {
                unit_id: "",
                name: p.unit || "Pcs",
                price: Number(p.price || 0),
                is_base: true,
              },
            ];

      // ✅ ambil base unit
      const base =
        mappedUnits.find((u) => u.is_base) || mappedUnits[0];

      // ✅ item baru ke cart
      const newItem: any = {
        id: p.id,
        product_id: (p as any).product_id || p.id,
        variant_id: (p as any).variant_id || null,
        name: p.name,
        qty: 1,
        stock: p.stock ?? 0,
        unit: base.unit_id || undefined,
        price: base.price,
        units: mappedUnits,
        image_url: p.image_url,
      };

      return [...prev, newItem]; 
    });
  };

  const updateQty = (id: string, qty: number) => {
    setCart((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const max = i.stock ?? getStock(id);
        const safeQty = Math.min(Math.max(qty, 1), max);
        return { ...i, qty: safeQty };
      })
    );
  };

  const removeItem = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const updateUnit = (id: string, unitId: string) => {
    setCart((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const selected = i.units?.find(
          (u: any) => String(u.unit_id) === String(unitId)
        );
        if (!selected) return i;
        return {
          ...i,
          unit: selected.unit_id,
          price: selected.price,  
        };
      })
    );
  };  
  /* ================= SYNC STOCK ================= */
  useEffect(() => {
    setCart((prev) =>
      prev.map((i) => {
        const max = getStock(i.id);
        return {
          ...i,
          stock: max,
          qty: Math.min(i.qty, max),
        };
      })
    );
  }, [products]);

  /* ================= CALC ================= */
  const normalizePrice = (n: any) => Number(n || 0);

  const subTotal = useMemo(
    () => cart.reduce((s, i) => s + normalizePrice(i.price) * i.qty, 0),
    [cart]
  );

  const discount = Math.min(defaultDiscount, subTotal);
  const dpp = Math.max(subTotal - discount, 0);
  const tax = dpp * (taxRate / 100);
  const service = dpp * (serviceRate / 100);
  const grandTotal = dpp + tax + service;

  const rupiah = (n: number) =>
    `Rp ${Number(n || 0).toLocaleString("id-ID")}`;

  const handlePrint = useReactToPrint({ contentRef: invoiceRef });
  const handleSelectOrder = (order: any) => {
    setSourceType("order");
    setOrderDp(Number(order.dp_amount || 0));   
    setSourceOrderId(order.id); 
    setCustomer({
      name: order.customer_name || "",
      phone: order.customer_phone || "",
      address: order.customer_address || "",
    });

  const cartItems: any[] = order.items.map((it: any) => ({
    id: String(it.variant_id || it.product_id || it.id),
    assembled_template_id:
      it.assembled_template_id || null,    
    product_id: String(it.product_id),
    variant_id: it.variant_id || null,
    name: it.name,
    qty: Number(it.quantity || 0),
    price: Number(it.price || it.base_price || it.total_price || 0),
    unit: it.unit_id || undefined,
    units: [],
    stock: 9999,
  }));

    setCart(cartItems);
  };

  /* ================= UI ================= */
  return (
    <div className="w-full h-[calc(100vh-120px)] flex flex-col gap-4 pb-20 pt-4">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 flex-1 overflow-hidden">
        {/* LEFT */}
        <div className="flex flex-col gap-4 overflow-hidden">
          <GlassCard>
            <CustomerInfoForm
              customer={customer}
              onChange={setCustomer}
              unitId={unitId}
              pendingOrders={pendingOrders}
              onSelectOrder={handleSelectOrder}
              showOrderSearch
            />
          </GlassCard>
          <GlassCard className="flex-1 flex flex-col overflow-hidden">
            <div className="sticky top-0 z-10 bg-background pb-3 border-b">
              <div className="flex items-center gap-2">

                {/* SEARCH */}
                <div className="flex-1">
                  <SearchInput
                    placeholder="Cari produk..."
                    value={search}
                    onChange={(v) => setSearch(String(v))}
                  />
                </div>

                {/* GRID */}
                <button
                  onClick={() => changeView("grid")}
                  className={`p-2 rounded-lg ${
                    viewMode === "grid"
                      ? "bg-teal-500 text-white"
                      : "bg-muted"
                  }`}
                >
                  <LayoutGrid size={16} />
                </button>

                {/* LIST */}
                <button
                  onClick={() => changeView("list")}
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
            <div className="flex-1 overflow-y-auto pr-2">
            {viewMode === "grid" && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {filteredProducts.map((p) => {
                  const baseUnit =
                    p.units?.find((u) => u.is_base) || p.units?.[0];

                  return (
                    <button
                      key={p.id}
                      onClick={() => {
                        addToCart(p);
                      }}
                      className="p-2 rounded-xl border hover:scale-[1.02] transition text-left relative z-10"
                      style={{ pointerEvents: "auto" }}
                    >
                      <div className="aspect-[4/3] rounded-lg overflow-hidden mb-2 bg-muted">
                        <img
                          src={p.image_url || "/no-image.png"}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="text-sm font-semibold line-clamp-2">
                        {p.name}
                      </div>

                      <div className="text-xs opacity-70 mt-1">
                        {rupiah(normalizePrice(baseUnit?.price || p.price))}
                      </div>

                      <div className="text-[11px] mt-1 text-muted-foreground">
                        Stok: {p.stock ?? 0} {baseUnit?.name || p.unit}
                      </div>

                      <div className="text-[11px] text-muted-foreground">
                        {p.warehouse || "-"}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

              {viewMode === "list" && (
                <div className="space-y-2">
                  {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    tabIndex={0}
                    onDoubleClick={() => addToCart(p)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") addToCart(p);
                    }}
                    className="flex items-center justify-between px-3 py-2 border rounded-lg cursor-pointer hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-teal-400"
                  >
                    <div className="flex items-center gap-3 w-full min-w-0 text-sm">

                      {/* NAMA */}
                      <span className="truncate font-medium">
                        {p.name}
                      </span>

                      {/* SEPARATOR */}
                      <span className="text-slate-400">||</span>

                      {/* UNIT */}
                      <span className="whitespace-nowrap text-xs text-slate-500">
                        {p.units?.[0]?.name || p.unit}
                      </span>

                      {/* SEPARATOR */}
                      <span className="text-slate-400">||</span>

                      {/* HARGA */}
                      <span className="whitespace-nowrap font-semibold text-teal-600">
                        {rupiah(normalizePrice(p.price))}
                      </span>

                      {/* STOCK */}
                      <span className="ml-auto text-xs text-slate-500 whitespace-nowrap">
                        Stok: {p.stock ?? 0} {p.unit}
                      </span>
                    </div>
                  </div>
                  ))}
                </div>
              )}

            </div>
          </GlassCard>
        </div>

        {/* RIGHT */}
        <div className="flex flex-col gap-4 overflow-hidden">

        <GlassCard>
          <div className="flex items-center justify-between gap-4">

            {/* LEFT - CUSTOMER */}
            <div className="flex-1 space-y-1 text-sm">
              <div className="flex items-center justify-between">
                <div className="font-medium">
                  {customer?.name || "Customer Umum"}
                </div>

                <button
                  className="text-xs text-primary hover:underline"
                  onClick={() => console.log("open customer picker")}
                >
                  Ganti
                </button>
              </div>

              <div className="text-muted-foreground text-xs">
                {customer?.phone || "-"}
              </div>

              <div className="text-muted-foreground text-xs line-clamp-1">
                {customer?.address || "-"}
              </div>
            </div>

            {/* RIGHT - TOTAL */}
            <div className="text-right min-w-[160px]">
              <div className="text-xs opacity-70">Grand Total</div>
              <div className="text-2xl font-bold text-teal-600">
                {rupiah(grandTotal)}
              </div>
            </div>

          </div>
        </GlassCard>

          <GlassCard className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto pr-2">
              <CartTable
                items={cart.map((item) => ({
                  id: item.id,
                  name: item.name,
                  qty: item.qty,
                  unit: item.unit,
                  price: item.price,

                  units: item.units ?? [], // 🔥 FIX DI SINI

                  onQtyChange: (v: number) => updateQty(item.id, v),
                  onUnitChange: (unit: string) => updateUnit(item.id, unit),
                  onRemove: () => removeItem(item.id),
                }))}
              />
            </div>

            <div className="pt-3 border-t">
              <TotalsSection
                subtotal={subTotal}
                discount={discount}
                tax={tax}
                serviceFee={service}
                total={grandTotal}
                taxRate={taxRate}
                serviceRate={serviceRate}
              />
            </div>
          </GlassCard>
        </div>
      </div>

      <PosActionFooter
        total={grandTotal}
        onPrint={handlePrint}
        onInvoice={() => console.log("invoice")}
        onPay={() => setOpenPayment(true)}
      />

      {/* REAL PRINT AREA */}
      <div ref={invoiceRef} className="hidden">
        <div>
          <h2>INVOICE</h2>
          {cart.map((i) => (
            <div key={i.id}>
              {i.name} x{i.qty} = {rupiah(i.price * i.qty)}
            </div>
          ))}
          <div>Total: {rupiah(grandTotal)}</div>
        </div>
      </div>
        <PaymentPosModal
          open={openPayment}
          onClose={() => setOpenPayment(false)}
          total={grandTotal}
          dpInitial={orderDp}
          onSubmit={async (pay) => {
            try {
              const payload = {
                customer,
                payment: pay,
                order_id: sourceOrderId,
                totals: {
                  subtotal: subTotal,
                  discount,
                  tax,
                  service,
                  grand_total: grandTotal,
                },

                items: cart.map((i: any) => ({
                  product_id:
                    i.product_id &&
                    i.product_id !== "null" &&
                    i.product_id !== null
                      ? i.product_id
                      : null,

                  variant_id: i.variant_id || null,
                  assembled_template_id:
                    i.assembled_template_id || null,

                  name: i.name,
                  qty: i.qty,
                  ...(i.unit ? { unit_id: i.unit } : {}),
                  price: i.price,
                  subtotal: i.qty * i.price,
                })),
              };

              const res = await fetch(
                `/api/seller/${unitId}/pos/checkout`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify(payload),
                }
              );

              const result = await res.json();

              if (!res.ok) {
                throw new Error(
                  result?.message || "Pembayaran gagal"
                );
              }

              alert(
                result?.message || "Pembayaran berhasil"
              );

              setCart([]);
              setCustomer({ name: "" });
              setOpenPayment(false);

            } catch (err: any) {
              alert(
                err?.message || "Terjadi kesalahan"
              );
            }
          }}
        />
    </div>
  );
}
