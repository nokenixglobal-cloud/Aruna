//===============================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\perdagangan-retail\penjualan\page.tsx
//===============================================================================

"use client";

import { useMemo, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import {
  ShoppingCart,
  Layers,
  Printer,
  CreditCard,
  MessageCircle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";

import ProductCard from "@/components/ui/cards/ProductCard";
import SearchInput from "@/components/ui/forms/SearchInput";
import CustomerInfoForm from "@/components/company/units/pos-penjualan/CustomerInfoForm";
import CartTable from "@/components/ui/tables/CartTable";
import TotalsSection from "@/components/ui/common/TotalsSection";
import ActionBar from "@/components/ui/common/ActionBar";

import InvoicePreviewModal from "@/components/company/units/invoice/InvoicePreviewModal";

/* ================= TYPES ================= */

type SaleMode = "direct" | "from-order";

type CartItem = {
  id: string;
  name: string;
  price: number;
  qty: number;
  unit?: string;
};

type Customer = {
  name: string;
  address?: string;
  phone?: string;
};

type OrderLite = {
  id: number;
  orderNo: string;
  customer: string;
  address?: string;
  items: CartItem[];
};

/* ================= DUMMY ================= */

const PRODUCTS = [
  { id: "1", name: "Spanduk 3x1 m", price: 1500000, unit: "pcs" },
  { id: "2", name: "Banner Roll Up", price: 850000, unit: "pcs" },
  { id: "3", name: "Kartu Nama", price: 250000, unit: "box" },
  { id: "4", name: "Brosur A4", price: 400000, unit: "rim" },
];

const ORDERS: OrderLite[] = [
  {
    id: 1,
    orderNo: "ORD-001",
    customer: "PT Papua Sejahtera",
    address: "Jl. Pendidikan No. 12, Sorong",
    items: [
      { id: "1", name: "Spanduk 3x1 m", price: 1500000, qty: 1, unit: "pcs" },
    ],
  },
];

const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

/* ================= PAGE ================= */

export default function PenjualanTitanPage() {
  const invoiceRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<SaleMode>("direct");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customer, setCustomer] = useState<Customer>({
    name: "",
    address: "",
    phone: "",
  });

  const [openInvoice, setOpenInvoice] = useState(false);
  const [openPickOrder, setOpenPickOrder] = useState(false);

  /* ================= CART ================= */

  const addToCart = (p: any) => {
    setCart((prev) => {
      const f = prev.find((i) => i.id === p.id);
      if (f)
        return prev.map((i) =>
          i.id === p.id ? { ...i, qty: i.qty + 1 } : i
        );
      return [...prev, { ...p, qty: 1 }];
    });
  };

  const subTotal = useMemo(
    () => cart.reduce((s, i) => s + i.price * i.qty, 0),
    [cart]
  );

  const discount = 0;
  const dpp = subTotal - discount;
  const ppn = dpp * 0.11;
  const grandTotal = dpp + ppn;

  /* ================= ORDER ================= */

  const pickOrder = (o: OrderLite) => {
    setMode("from-order");
    setCustomer({ name: o.customer, address: o.address });
    setCart(o.items.map((i) => ({ ...i })));
    setOpenPickOrder(false);
  };

  /* ================= PRINT ================= */

  const handlePrintA4 = useReactToPrint({
    contentRef: invoiceRef,
  });

  /* ================= ACTIONS ================= */

  const bayarDanSimpan = async () => {
    console.log("SAVE TRANSACTION");
    alert("Transaksi tersimpan");
    setCart([]);
  };

  const kirimWhatsApp = () => {
    const msg = `INVOICE\n${rupiah(grandTotal)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const userContext = {
    role: "user",
    units: [{ id: 1, nama_unit: "ASGRAFIKA", alamat_unit: "Sorong", logo_unit: "/logo.png" }],
    activeUnitId: 1,
  };

  /* ================= RENDER ================= */

  return (
    <div className="w-full px-4 pb-24 space-y-6">
      <PageHeader
        title="Penjualan"
        subtitle="Kasir & Invoice Terintegrasi"
        actions={
          <div className="flex gap-2">
            <ActionButton
              onClick={() => {
                setMode("direct");
                setCart([]);
              }}
            >
              <ShoppingCart size={16} /> Kasir Langsung
            </ActionButton>
            <ActionButton variant="primary" onClick={() => setOpenPickOrder(true)}>
              <Layers size={16} /> Dari Pesanan
            </ActionButton>
          </div>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* LEFT */}
        <div className="xl:col-span-2 space-y-4">
          <GlassCard>
            <CustomerInfoForm 
              customer={customer} 
              onChange={setCustomer} 
            />
          </GlassCard>

          {mode === "direct" && (
            <>
              <SearchInput placeholder="Cari produk / jasa..." />

              <div className="grid grid-cols-2 gap-4">
                {PRODUCTS.map((p) => (
                  <ProductCard
                    key={p.id}
                    title={p.name}
                    price={rupiah(p.price)}
                    onClick={() => addToCart(p)}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* RIGHT */}
        <div className="xl:col-span-3">
          <GlassCard className="space-y-4">
            <h2 className="text-lg font-bold">Nota Penjualan</h2>

            <CartTable items={cart} />

            <TotalsSection
              subtotal={subTotal}
              discount={discount}
              tax={ppn}
              total={grandTotal}
            />

            <ActionBar>
              <ActionButton onClick={() => setOpenInvoice(true)}>
                <Printer size={16} /> Invoice
              </ActionButton>
              <ActionButton variant="primary" onClick={bayarDanSimpan}>
                <CreditCard size={16} /> Bayar & Simpan
              </ActionButton>
              <ActionButton onClick={kirimWhatsApp}>
                <MessageCircle size={16} /> Kirim WA
              </ActionButton>
            </ActionBar>
          </GlassCard>
        </div>
      </div>

      {/* PICK ORDER */}
      <BaseModal
        open={openPickOrder}
        onClose={() => setOpenPickOrder(false)}
        title="Pilih Pesanan"
      >
        <div className="space-y-3">
          {ORDERS.map((o) => (
            <button
              key={o.id}
              onClick={() => pickOrder(o)}
              className="w-full text-left p-3 rounded-xl border"
            >
              <b>{o.orderNo}</b> — {o.customer}
            </button>
          ))}
        </div>
      </BaseModal>

      {/* INVOICE */}
      <InvoicePreviewModal
        open={openInvoice}
        onClose={() => setOpenInvoice(false)}
        onPrint={handlePrintA4}
        onSendWA={kirimWhatsApp}
        data={{
          invoiceNo: "AUTO",
          date: new Date().toLocaleDateString("id-ID"),
          customerName: customer.name,
          customerAddress: customer.address,
          items: cart,
          total: grandTotal,
          source: mode,
        }}
        user={userContext}
        ref={invoiceRef}
      />
    </div>
  );
}
